// 把一条生成任务的输入收敛成确定的请求参数。
// 优先级：命令行 / 批量任务字段 > 提示词文件头信息 > 环境变量 > 内置默认值。

import { extname, resolve } from 'node:path';
import { CliError, EXIT } from './errors.mjs';
import { parsePromptText, readPromptFile } from './prompt.mjs';
import { resolveSize } from './sizes.mjs';

export const DEFAULT_MODEL = 'gpt-image-2.5-flare';
export const DEFAULT_QUALITY = 'medium';
export const DEFAULT_AR = '1:1';
const QUALITIES = new Set(['low', 'medium', 'high', 'xhigh', 'max', 'auto']);
const FORMAT_BY_EXT = { '.png': 'png', '.jpg': 'jpeg', '.jpeg': 'jpeg', '.webp': 'webp' };

const badArgs = (message, code = 'bad_args') => new CliError(message, { exitCode: EXIT.BAD_ARGS, code });

export function formatFromPath(path) {
  const format = FORMAT_BY_EXT[extname(path).toLowerCase()];
  if (!format) throw badArgs(`输出文件扩展名需为 .png / .jpg / .jpeg / .webp：${path}`);
  return format;
}

/**
 * @param input { prompt?, promptFile?, out, ar?, size?, quality?, model? }
 * @param baseDir 相对路径的基准目录（批量模式为批量文件所在目录）
 */
export async function resolveTask(input, { baseDir = process.cwd(), env = process.env } = {}) {
  if (!input.out) throw badArgs('缺少输出路径 --out');
  if (input.prompt && input.promptFile) throw badArgs('--prompt 和 --prompt-file 只能二选一');
  if (!input.prompt && !input.promptFile) throw badArgs('需要 --prompt 或 --prompt-file');

  let parsed;
  if (input.promptFile) {
    const promptPath = resolve(baseDir, input.promptFile);
    try {
      parsed = await readPromptFile(promptPath);
    } catch (error) {
      throw badArgs(`读不到提示词文件 ${promptPath}：${error.message}`, 'prompt_file_unreadable');
    }
  } else {
    parsed = parsePromptText(input.prompt);
  }
  if (!parsed.prompt) throw badArgs('提示词为空', 'empty_prompt');

  const meta = parsed.meta;
  const model = input.model || meta.model || env.OPENAI_IMAGE_MODEL || DEFAULT_MODEL;
  const quality = input.quality || meta.quality || DEFAULT_QUALITY;
  if (!QUALITIES.has(quality)) throw badArgs(`quality 只能是 ${[...QUALITIES].join(' / ')}：${quality}`);

  const out = resolve(baseDir, input.out);
  const format = formatFromPath(out);
  let sizeInfo;
  try {
    sizeInfo = resolveSize({
      model,
      ar: input.ar || meta.ar || DEFAULT_AR,
      size: input.size || (input.ar ? undefined : meta.size),
      quality,
    });
  } catch (error) {
    throw badArgs(error.message, 'bad_size');
  }

  return {
    prompt: parsed.prompt,
    out,
    model,
    quality,
    format,
    size: sizeInfo.size,
    sizeAdjusted: sizeInfo.adjusted,
  };
}
