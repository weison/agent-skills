// OpenAI Images API（POST {baseUrl}/images/generations）。
// API Key 只放在 Authorization 头里，不写进返回值、错误信息或日志。
// 只对限流、5xx、网络错误和超时重试；参数错误、内容审核拒绝等直接失败。

import { CliError, EXIT } from './errors.mjs';

export const DEFAULT_BASE_URL = 'https://api.openai.com/v1';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function apiError(status, body) {
  const detail = body?.error ?? {};
  const message = detail.message || `OpenAI 返回 HTTP ${status}`;
  if (status === 401 || status === 403) {
    return new CliError(`鉴权失败：${message}`, { exitCode: EXIT.AUTH, code: 'auth_failed', status });
  }
  const retryable = status === 408 || status === 409 || status === 429 || status >= 500;
  return new CliError(message, {
    exitCode: EXIT.API,
    code: detail.code || detail.type || `http_${status}`,
    status,
    retryable,
  });
}

async function readJson(response) {
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    return { error: { message: text.slice(0, 300) } };
  }
}

async function requestOnce({ fetchImpl, baseUrl, apiKey, body, timeoutMs }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(`${baseUrl.replace(/\/+$/, '')}/images/generations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const json = await readJson(response);
    if (!response.ok) throw apiError(response.status, json);

    const item = json?.data?.[0];
    if (item?.b64_json) {
      return { buffer: Buffer.from(item.b64_json, 'base64'), json, item };
    }
    // 部分 OpenAI 兼容网关返回 url 而不是 base64
    if (item?.url) {
      const image = await fetchImpl(item.url, { signal: controller.signal });
      if (!image.ok) throw apiError(image.status, null);
      return { buffer: Buffer.from(await image.arrayBuffer()), json, item };
    }
    throw new CliError('响应里没有图片数据（data[0].b64_json / url）', { exitCode: EXIT.API, code: 'empty_response' });
  } catch (error) {
    if (error instanceof CliError) throw error;
    if (error?.name === 'AbortError') {
      throw new CliError(`请求超过 ${Math.round(timeoutMs / 1000)} 秒未完成`, {
        exitCode: EXIT.TIMEOUT,
        code: 'timeout',
        retryable: true,
      });
    }
    throw new CliError(`网络错误：${error?.message ?? error}`, { exitCode: EXIT.API, code: 'network_error', retryable: true });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * 生成一张图片。返回 { buffer, usage, revisedPrompt, attempts }。
 * retries 是失败后的额外重试次数；退避为 2s、4s……
 */
export async function generateImage({
  apiKey,
  baseUrl = DEFAULT_BASE_URL,
  model,
  prompt,
  size,
  quality,
  format,
  timeoutMs,
  retries,
  retryDelayMs = 2000,
  fetchImpl = globalThis.fetch,
}) {
  const body = { model, prompt, size, quality, output_format: format, n: 1 };
  if (format === 'jpeg' || format === 'webp') body.output_compression = 85;

  let attempt = 0;
  for (;;) {
    attempt += 1;
    try {
      const { buffer, json, item } = await requestOnce({ fetchImpl, baseUrl, apiKey, body, timeoutMs });
      return { buffer, usage: json.usage ?? null, revisedPrompt: item.revised_prompt ?? null, attempts: attempt };
    } catch (error) {
      if (!error.retryable || attempt > retries) {
        error.attempts = attempt;
        throw error;
      }
      await sleep(retryDelayMs * attempt);
    }
  }
}
