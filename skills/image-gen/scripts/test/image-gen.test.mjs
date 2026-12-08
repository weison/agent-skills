// 运行：node --test skills/image-gen/scripts/test/
// 用本地 HTTP 服务模拟 OpenAI Images API，不需要真实 Key，也不产生费用。

import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { parsePromptText } from '../lib/prompt.mjs';
import { resolveSize } from '../lib/sizes.mjs';

const CLI = join(dirname(fileURLToPath(import.meta.url)), '..', 'image-gen.mjs');
const PNG_1X1 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

function runCli(args, env = {}) {
  return new Promise((resolvePromise) => {
    execFile(
      process.execPath,
      [CLI, ...args],
      { env: { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, ...env } },
      (error, stdout, stderr) => {
        resolvePromise({ code: error ? error.code : 0, json: JSON.parse(stdout), stderr });
      },
    );
  });
}

describe('resolveSize', () => {
  it('gpt-image-2 系列按质量推算 16 的倍数尺寸', () => {
    assert.equal(resolveSize({ model: 'gpt-image-2.5-flare', ar: '16:9', quality: 'medium' }).size, '1536x864');
    assert.equal(resolveSize({ model: 'gpt-image-2.5-flare', ar: '16:9', quality: 'high' }).size, '2048x1152');
    assert.equal(resolveSize({ model: 'gpt-image-2', ar: '3:4', quality: 'high' }).size, '1536x2048');
  });

  it('低质量小图会抬到最小像素数以上', () => {
    const { size } = resolveSize({ model: 'gpt-image-2', ar: '16:9', quality: 'low' });
    const [w, h] = size.split('x').map(Number);
    assert.ok(w * h >= 655_360 && w % 16 === 0 && h % 16 === 0, size);
  });

  it('旧模型取最接近的固定尺寸并标记调整', () => {
    assert.deepEqual(resolveSize({ model: 'gpt-image-1.5', ar: '16:9', quality: 'high' }), {
      size: '1536x1024',
      adjusted: true,
    });
    assert.equal(resolveSize({ model: 'gpt-image-1.5', ar: '1:1', quality: 'high' }).adjusted, false);
  });

  it('拒绝超出 3:1 的比例和非法自定义尺寸', () => {
    assert.throws(() => resolveSize({ model: 'gpt-image-2', ar: '4:1', quality: 'medium' }));
    assert.throws(() => resolveSize({ model: 'gpt-image-2', size: '1000x1000', quality: 'medium' }));
  });
});

describe('parsePromptText', () => {
  it('头信息只取已知键，正文是提示词', () => {
    const { prompt, meta } = parsePromptText('---\naspect_ratio: "16:9"  # 封面\nquality: high\nfoo: bar\n---\n\n一只猫\n');
    assert.equal(prompt, '一只猫');
    assert.deepEqual(meta, { ar: '16:9', quality: 'high' });
  });
});

describe('CLI', () => {
  let server;
  let baseUrl;
  let dir;
  const requests = [];
  const plan = [];

  before(async () => {
    dir = await mkdtemp(join(tmpdir(), 'image-gen-test-'));
    server = createServer((req, res) => {
      let body = '';
      req.on('data', (chunk) => (body += chunk));
      req.on('end', () => {
        requests.push({ auth: req.headers.authorization, body: JSON.parse(body || '{}') });
        const [status, payload] = plan.shift() ?? [200, { data: [{ b64_json: PNG_1X1 }], usage: { total_tokens: 1 } }];
        res.writeHead(status, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(payload));
      });
    });
    await new Promise((r) => server.listen(0, '127.0.0.1', r));
    baseUrl = `http://127.0.0.1:${server.address().port}/v1`;
  });

  after(async () => {
    server.close();
    await rm(dir, { recursive: true, force: true });
  });

  const env = () => ({ OPENAI_API_KEY: 'sk-test', OPENAI_BASE_URL: baseUrl });

  it('dry-run 不需要 Key，读取提示词文件头信息', async () => {
    const promptFile = join(dir, 'p.md');
    await writeFile(promptFile, '---\naspect_ratio: 16:9\nquality: high\n---\n封面插画');
    const { code, json } = await runCli(['--prompt-file', promptFile, '--out', join(dir, 'a.webp'), '--dry-run']);
    assert.equal(code, 0);
    assert.equal(json.size, '2048x1152');
    assert.equal(json.format, 'webp');
    assert.equal(json.promptChars, 4);
  });

  it('缺少 Key 时退出码 3', async () => {
    const { code, json } = await runCli(['--prompt', 'x', '--out', join(dir, 'k.png')]);
    assert.equal(code, 3);
    assert.equal(json.error.code, 'missing_api_key');
  });

  it('成功时写入文件，Key 不出现在输出里', async () => {
    const out = join(dir, 'ok', 'cover.png');
    const { code, json, stderr } = await runCli(['--prompt', '封面', '--out', out, '--ar', '16:9'], env());
    assert.equal(code, 0);
    assert.equal((await readFile(out)).toString('base64'), PNG_1X1);
    const last = requests.at(-1);
    assert.equal(last.auth, 'Bearer sk-test');
    assert.equal(last.body.size, '1536x864');
    assert.ok(!JSON.stringify(json).includes('sk-test') && !stderr.includes('sk-test'));
  });

  it('输出文件已存在且没加 --force 时退出码 2', async () => {
    const out = join(dir, 'ok', 'cover.png');
    const { code, json } = await runCli(['--prompt', '封面', '--out', out], env());
    assert.equal(code, 2);
    assert.equal(json.error.code, 'output_exists');
  });

  it('5xx 会重试，成功后记录尝试次数', async () => {
    plan.push([500, { error: { message: 'boom' } }]);
    const { code, json } = await runCli(['--prompt', 'x', '--out', join(dir, 'retry.png'), '--retries', '1'], env());
    assert.equal(code, 0);
    assert.equal(json.attempts, 2);
  });

  it('401 退出码 3，内容审核拒绝退出码 4 且不重试', async () => {
    plan.push([401, { error: { message: 'bad key' } }]);
    const auth = await runCli(['--prompt', 'x', '--out', join(dir, 'auth.png')], env());
    assert.equal(auth.code, 3);

    const before = requests.length;
    plan.push([400, { error: { message: 'blocked', code: 'moderation_blocked' } }]);
    const blocked = await runCli(['--prompt', 'x', '--out', join(dir, 'blocked.png')], env());
    assert.equal(blocked.code, 4);
    assert.equal(blocked.json.error.code, 'moderation_blocked');
    assert.equal(requests.length - before, 1);
  });

  it('批量：已存在的跳过，失败项不影响其他项，退出码 6', async () => {
    const batchDir = join(dir, 'batch');
    const batchFile = join(dir, 'batch.json');
    await writeFile(join(dir, 'b1.md'), '---\naspect_ratio: 4:3\n---\n第一张');
    await writeFile(
      batchFile,
      JSON.stringify({
        tasks: [
          { promptFile: 'b1.md', out: 'batch/01.png' },
          { prompt: '第二张', out: 'ok/cover.png' },
          { prompt: '第三张', out: 'batch/03.png', ar: '5:1' },
        ],
      }),
    );
    const { code, json } = await runCli(['--batch', batchFile, '--jobs', '2'], env());
    assert.equal(code, 6);
    assert.equal(json.succeeded, 1);
    assert.equal(json.skipped, 1);
    assert.equal(json.failed, 1);
    assert.equal(json.results[0].size, '1536x1152');
    assert.ok(await readFile(join(batchDir, '01.png')));
  });
});
