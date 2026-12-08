#!/usr/bin/env node
// image-gen：调用 OpenAI Images API 生成图片并写到指定路径。
// 标准输出永远只有一个 JSON 对象，给 agent 解析；人读的提示写到标准错误。
// 零依赖，需要 Node 18+。退出码见 lib/errors.mjs 和 SKILL.md。

import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { CliError, EXIT, toErrorJson } from './lib/errors.mjs';
import { DEFAULT_BASE_URL, generateImage } from './lib/openai.mjs';
import { resolveTask } from './lib/task.mjs';

const HELP = `用法：
  node image-gen.mjs --prompt-file <file.md> --out <image.png> [--ar 16:9] [--quality medium]
  node image-gen.mjs --prompt "<text>" --out <image.webp> [--size 1536x864]
  node image-gen.mjs --batch <batch.json> [--jobs 2]

选项：
  --prompt <text>        提示词文本（与 --prompt-file 二选一）
  --prompt-file <path>   提示词文件，可带 YAML 头信息（aspect_ratio / quality / size / model）
  --out <path>           输出路径，扩展名决定格式：.png / .jpg / .jpeg / .webp
  --ar <W:H>             比例，默认 1:1，范围 1:3 到 3:1
  --size <WxH|auto>      显式尺寸，优先于 --ar
  --quality <q>          low / medium / high / xhigh / max / auto，默认 medium
  --model <id>           默认读 OPENAI_IMAGE_MODEL，否则 gpt-image-2.5-flare
  --batch <path>         批量任务文件，相对路径以该文件所在目录为基准
  --jobs <n>             批量并发数，默认 2，最大 8
  --timeout <sec>        单次请求超时，默认 180
  --retries <n>          限流 / 5xx / 网络错误的重试次数，默认 2
  --force                覆盖已存在的输出文件（批量模式下也会重画已有图片）
  --dry-run              只打印解析后的请求，不调用 API、不需要 Key
  -h, --help             显示帮助

环境变量：OPENAI_API_KEY（必需）、OPENAI_BASE_URL、OPENAI_IMAGE_MODEL`;

const OPTIONS = {
  prompt: { type: 'string' },
  'prompt-file': { type: 'string' },
  out: { type: 'string' },
  ar: { type: 'string' },
  size: { type: 'string' },
  quality: { type: 'string' },
  model: { type: 'string' },
  batch: { type: 'string' },
  jobs: { type: 'string' },
  timeout: { type: 'string' },
  retries: { type: 'string' },
  force: { type: 'boolean', default: false },
  'dry-run': { type: 'boolean', default: false },
  help: { type: 'boolean', short: 'h', default: false },
};

const badArgs = (message) => new CliError(message, { exitCode: EXIT.BAD_ARGS, code: 'bad_args' });

function intOption(value, name, { fallback, min, max }) {
  if (value === undefined) return fallback;
  const n = Number(value);
  if (!Number.isInteger(n) || n < min || n > max) throw badArgs(`--${name} 需为 ${min}–${max} 的整数`);
  return n;
}

const exists = (path) => access(path).then(() => true, () => false);

async function runTask(input, ctx) {
  const task = await resolveTask(input, { baseDir: ctx.baseDir });
  const summary = { path: task.out, model: task.model, size: task.size, quality: task.quality, format: task.format };
  if (task.sizeAdjusted) summary.sizeAdjusted = true;

  if (ctx.dryRun) return { ok: true, dryRun: true, ...summary, promptChars: task.prompt.length };
  if (!ctx.force && (await exists(task.out))) {
    if (ctx.skipExisting) return { ok: true, skipped: true, ...summary };
    throw new CliError(`输出文件已存在：${task.out}（换一个文件名，或加 --force 覆盖）`, {
      exitCode: EXIT.BAD_ARGS,
      code: 'output_exists',
    });
  }

  const started = Date.now();
  const result = await generateImage({ ...ctx.api, ...task });
  await mkdir(dirname(task.out), { recursive: true });
  await writeFile(task.out, result.buffer);
  return {
    ok: true,
    ...summary,
    bytes: result.buffer.length,
    elapsedMs: Date.now() - started,
    attempts: result.attempts,
    usage: result.usage,
    ...(result.revisedPrompt ? { revisedPrompt: result.revisedPrompt } : {}),
  };
}

async function loadBatch(path) {
  let json;
  try {
    json = JSON.parse(await readFile(path, 'utf8'));
  } catch (error) {
    throw badArgs(`批量文件读取或解析失败：${error.message}`);
  }
  const tasks = Array.isArray(json) ? json : json?.tasks;
  if (!Array.isArray(tasks) || tasks.length === 0) throw badArgs('批量文件需要非空的 tasks 数组');
  return tasks;
}

async function runBatch(tasks, ctx, jobs) {
  const results = new Array(tasks.length);
  let next = 0;
  const worker = async () => {
    while (next < tasks.length) {
      const index = next++;
      try {
        results[index] = await runTask(tasks[index], ctx);
      } catch (error) {
        results[index] = { ok: false, out: tasks[index]?.out, error: toErrorJson(error) };
      }
      const r = results[index];
      process.stderr.write(`[${index + 1}/${tasks.length}] ${r.ok ? (r.skipped ? '跳过（已存在）' : '完成') : '失败'} ${r.path ?? r.out ?? ''}\n`);
    }
  };
  await Promise.all(Array.from({ length: Math.min(jobs, tasks.length) }, worker));
  const failed = results.filter((r) => !r.ok).length;
  const skipped = results.filter((r) => r.skipped).length;
  return {
    ok: failed === 0,
    total: tasks.length,
    succeeded: tasks.length - failed - skipped,
    skipped,
    failed,
    results,
  };
}

async function main(argv) {
  let values;
  try {
    ({ values } = parseArgs({ args: argv, options: OPTIONS, strict: true }));
  } catch (error) {
    throw badArgs(error.message);
  }
  if (values.help) {
    process.stderr.write(`${HELP}\n`);
    return { output: { ok: true, help: true }, exitCode: EXIT.OK };
  }

  const dryRun = values['dry-run'];
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!dryRun && !apiKey) {
    throw new CliError('缺少环境变量 OPENAI_API_KEY', { exitCode: EXIT.AUTH, code: 'missing_api_key' });
  }
  const ctx = {
    dryRun,
    force: values.force,
    api: {
      apiKey,
      baseUrl: process.env.OPENAI_BASE_URL || DEFAULT_BASE_URL,
      timeoutMs: intOption(values.timeout, 'timeout', { fallback: 180, min: 10, max: 900 }) * 1000,
      retries: intOption(values.retries, 'retries', { fallback: 2, min: 0, max: 5 }),
    },
  };

  if (values.batch) {
    const batchPath = resolve(values.batch);
    const tasks = await loadBatch(batchPath);
    const jobs = intOption(values.jobs, 'jobs', { fallback: 2, min: 1, max: 8 });
    const output = await runBatch(tasks, { ...ctx, baseDir: dirname(batchPath), skipExisting: true }, jobs);
    return { output, exitCode: output.ok ? EXIT.OK : EXIT.PARTIAL };
  }

  const output = await runTask(
    {
      prompt: values.prompt,
      promptFile: values['prompt-file'],
      out: values.out,
      ar: values.ar,
      size: values.size,
      quality: values.quality,
      model: values.model,
    },
    { ...ctx, baseDir: process.cwd() },
  );
  return { output, exitCode: EXIT.OK };
}

main(process.argv.slice(2))
  .then(({ output, exitCode }) => {
    process.stdout.write(`${JSON.stringify(output, null, 2)}\n`);
    process.exitCode = exitCode;
  })
  .catch((error) => {
    const exitCode = error instanceof CliError ? error.exitCode : EXIT.UNEXPECTED;
    process.stdout.write(`${JSON.stringify({ ok: false, error: toErrorJson(error) }, null, 2)}\n`);
    process.stderr.write(`image-gen 失败：${error.message}\n`);
    process.exitCode = exitCode;
  });
