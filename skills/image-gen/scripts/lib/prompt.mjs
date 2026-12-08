// 读取提示词文件。文件可带简单的 YAML 头信息（--- 包裹的 key: value 行），
// 头信息只给本地参数用（比例、质量、尺寸、模型），不会发给模型；正文才是提示词。

import { readFile } from 'node:fs/promises';

const META_KEYS = {
  aspect_ratio: 'ar',
  ar: 'ar',
  quality: 'quality',
  size: 'size',
  model: 'model',
};

export function parsePromptText(text) {
  const normalized = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(normalized);
  if (!match) return { prompt: normalized.trim(), meta: {} };

  const meta = {};
  for (const line of match[1].split('\n')) {
    const pair = /^([A-Za-z_]+)\s*:\s*(.*)$/.exec(line.trim());
    if (!pair) continue;
    const key = META_KEYS[pair[1]];
    const value = pair[2].replace(/\s+#.*$/, '').replace(/^["']|["']$/g, '').trim();
    if (key && value) meta[key] = value;
  }
  return { prompt: match[2].trim(), meta };
}

export async function readPromptFile(path) {
  return parsePromptText(await readFile(path, 'utf8'));
}
