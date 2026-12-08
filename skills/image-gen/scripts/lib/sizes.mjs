// 比例 + 质量 → OpenAI Images API 的 size 字符串。
// gpt-image-2 系列接受自定义 WIDTHxHEIGHT：宽高为 16 的倍数、长短边比 ≤ 3:1、
// 最长边 ≤ 3840、总像素在 655,360–8,294,400 之间。更早的 GPT Image 模型只接受三个固定尺寸。

const MIN_PIXELS = 655_360;
const MAX_PIXELS = 8_294_400;
const MAX_EDGE = 3840;
const MAX_RATIO = 3;

const LONG_EDGE_BY_QUALITY = {
  low: 1024,
  medium: 1536,
  auto: 1536,
  high: 2048,
  xhigh: 2048,
  max: 2048,
};

const FIXED_SIZES = [
  { w: 1024, h: 1024 },
  { w: 1536, h: 1024 },
  { w: 1024, h: 1536 },
];

export function supportsCustomSize(model) {
  return /^gpt-image-2(\.|-|$)/.test(model);
}

export function parseAspectRatio(ar) {
  const match = /^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/.exec(String(ar).trim());
  if (!match) throw new Error(`比例格式不对：${ar}，应为 16:9 这样的 W:H`);
  const ratio = Number(match[1]) / Number(match[2]);
  if (!(ratio > 0)) throw new Error(`比例必须为正数：${ar}`);
  if (ratio > MAX_RATIO || ratio < 1 / MAX_RATIO) {
    throw new Error(`比例 ${ar} 超出 1:3 到 3:1 的范围`);
  }
  return ratio;
}

export function parseSize(size) {
  const match = /^(\d+)x(\d+)$/.exec(String(size).trim());
  if (!match) throw new Error(`尺寸格式不对：${size}，应为 1536x864 这样的 WxH`);
  return { w: Number(match[1]), h: Number(match[2]) };
}

export function validateCustomSize({ w, h }) {
  if (w % 16 || h % 16) throw new Error(`宽高必须是 16 的倍数：${w}x${h}`);
  if (Math.max(w, h) > MAX_EDGE) throw new Error(`最长边不能超过 ${MAX_EDGE}：${w}x${h}`);
  if (Math.max(w, h) / Math.min(w, h) > MAX_RATIO) throw new Error(`长短边比不能超过 3:1：${w}x${h}`);
  const pixels = w * h;
  if (pixels < MIN_PIXELS || pixels > MAX_PIXELS) {
    throw new Error(`总像素需在 ${MIN_PIXELS}–${MAX_PIXELS} 之间：${w}x${h}`);
  }
}

const roundTo16 = (n) => Math.max(16, Math.round(n / 16) * 16);

function customSizeFor(ratio, quality) {
  const longEdge = LONG_EDGE_BY_QUALITY[quality] ?? LONG_EDGE_BY_QUALITY.medium;
  let w = ratio >= 1 ? longEdge : roundTo16(longEdge * ratio);
  let h = ratio >= 1 ? roundTo16(longEdge / ratio) : longEdge;
  if (w * h < MIN_PIXELS) {
    const scale = Math.sqrt(MIN_PIXELS / (w * h));
    w = Math.ceil((w * scale) / 16) * 16;
    h = Math.ceil((h * scale) / 16) * 16;
  }
  return { w, h };
}

function closestFixedSize(ratio) {
  return FIXED_SIZES.reduce((best, size) =>
    Math.abs(Math.log(size.w / size.h / ratio)) < Math.abs(Math.log(best.w / best.h / ratio)) ? size : best,
  );
}

/**
 * 解析最终请求尺寸。显式 size 优先；否则按比例和质量推算。
 * 返回 { size: "WxH", adjusted: boolean }，adjusted 表示旧模型只能取最接近的固定尺寸。
 */
export function resolveSize({ model, ar, size, quality }) {
  const custom = supportsCustomSize(model);
  if (size) {
    if (size === 'auto') return { size: 'auto', adjusted: false };
    const parsed = parseSize(size);
    if (custom) {
      validateCustomSize(parsed);
      return { size: `${parsed.w}x${parsed.h}`, adjusted: false };
    }
    const fixed = closestFixedSize(parsed.w / parsed.h);
    const adjusted = fixed.w !== parsed.w || fixed.h !== parsed.h;
    return { size: `${fixed.w}x${fixed.h}`, adjusted };
  }
  const ratio = parseAspectRatio(ar);
  if (!custom) {
    const fixed = closestFixedSize(ratio);
    return { size: `${fixed.w}x${fixed.h}`, adjusted: Math.abs(fixed.w / fixed.h - ratio) > 0.01 };
  }
  const computed = customSizeFor(ratio, quality);
  validateCustomSize(computed);
  return { size: `${computed.w}x${computed.h}`, adjusted: false };
}
