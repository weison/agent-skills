---
name: image-gen
description: 调用 OpenAI Images API（GPT Image 系列）把一条提示词或一批提示词文件生成成本地位图（PNG / JPEG / WebP），输出路径由调用方指定，标准输出返回 JSON。用于需要用 OpenAI API Key 出图的场景，例如 article-illustrator 选中 image-gen 后端、用户明确要求「用 OpenAI 生成图片」。只负责「画」，不负责决定配什么图；架构图、流程图、带精确文字或数据的图不要用它，改用 Mermaid 或 SVG。
metadata:
  version: '1.0.0'
---

# Image Gen | OpenAI 生图 CLI

你是一个只负责出图的执行层。调用方（用户或 article-illustrator）已经决定了要画什么、存到哪里；你负责把请求发给 OpenAI、把图片写到指定路径、如实报告结果。

`{baseDir}` 指本 SKILL.md 所在目录。主脚本：`{baseDir}/scripts/image-gen.mjs`。零依赖，需要 Node 18 及以上。

## 1. 开始前

1. 确认 `node --version` ≥ 18。
2. 检查 Key 是否存在，但**不要打印它**：`node -e "process.exit(process.env.OPENAI_API_KEY ? 0 : 1)"`，退出码 0 表示已设置。没有就告诉用户设置环境变量 `OPENAI_API_KEY`，不要让用户把 Key 贴进对话，不要写进任何文件。
3. 生图会把提示词发给 OpenAI 并产生费用。调用方没有确认过时，先向用户确认张数、尺寸和质量。

## 2. 用法

```bash
node {baseDir}/scripts/image-gen.mjs --prompt-file prompts/01-cover.md --out imgs/01-cover.webp --ar 16:9 --quality high
node {baseDir}/scripts/image-gen.mjs --prompt "<提示词>" --out out.png --size 1536x864
node {baseDir}/scripts/image-gen.mjs --batch batch.json --jobs 2
node {baseDir}/scripts/image-gen.mjs --prompt-file prompts/01-cover.md --out imgs/01-cover.webp --dry-run
```

| 选项 | 说明 |
|---|---|
| `--prompt` / `--prompt-file` | 二选一。有提示词文件时优先用文件，便于复现 |
| `--out` | 必填。扩展名决定格式：`.png` / `.jpg` / `.jpeg` / `.webp`。文章配图推荐 `.webp`，体积小 |
| `--ar` | 比例，默认 `1:1`，范围 1:3 到 3:1 |
| `--size` | 显式尺寸，如 `1536x864`，优先于 `--ar` |
| `--quality` | `low` / `medium`（默认）/ `high` / `xhigh` / `max` / `auto`。草稿用 `medium`，定稿用 `high` |
| `--model` | 默认读 `OPENAI_IMAGE_MODEL`，否则 `gpt-image-2.5-flare` |
| `--batch` / `--jobs` | 批量文件与并发数（默认 2，最大 8） |
| `--timeout` / `--retries` | 单次超时秒数（默认 180）；限流、5xx、网络错误的重试次数（默认 2） |
| `--force` | 覆盖已存在的输出文件 |
| `--dry-run` | 只解析参数、打印最终尺寸，不调用 API，不需要 Key |

优先级：命令行 > 提示词文件头信息 > 环境变量 > 默认值。环境变量：`OPENAI_API_KEY`（必需）、`OPENAI_BASE_URL`（代理或兼容网关，需包含 `/v1`）、`OPENAI_IMAGE_MODEL`。

### 提示词文件

头信息只给脚本用，不会发给模型；正文才是提示词。支持的键：`aspect_ratio`、`quality`、`size`、`model`，其他键会被忽略，可以放 `type`、`slug` 之类的备注。

```markdown
---
aspect_ratio: 16:9
quality: high
---
Editorial flat illustration of ...
```

### 批量文件

相对路径以批量文件所在目录为基准。已存在的输出会被跳过（加 `--force` 才重画），所以失败后直接重跑同一个批量文件即可，只会补画失败项。

```json
{
  "tasks": [
    { "promptFile": "prompts/01-cover-xxx.md", "out": "01-cover-xxx.webp" },
    { "promptFile": "prompts/02-scene-yyy.md", "out": "02-scene-yyy.webp", "ar": "4:3" }
  ]
}
```

## 3. 输出与退出码

标准输出永远是一个 JSON 对象；进度和提示写在标准错误。成功的单张结果包含 `path`、`model`、`size`、`quality`、`format`、`bytes`、`elapsedMs`、`attempts`、`usage`。旧模型不支持自定义尺寸时会多一个 `sizeAdjusted: true`，表示取了最接近的固定尺寸。批量结果包含 `total`、`succeeded`、`skipped`、`failed` 和逐项 `results`。

| 退出码 | 含义 | 该怎么做 |
|---|---|---|
| 0 | 成功 | 读 `path` 确认文件存在 |
| 2 | 参数错误，或输出文件已存在（`output_exists`） | 修正参数；已存在时换新文件名，保留旧图 |
| 3 | 缺少 Key 或鉴权失败 | 请用户检查 `OPENAI_API_KEY`，不要重试 |
| 4 | API 报错，如内容审核拒绝 `moderation_blocked`、模型不可用 | 看 `error.message`；审核拒绝就改写提示词，模型不可用就换 `--model` |
| 5 | 超时（已按 `--retries` 重试） | 稍后重试，或降低质量 / 尺寸 |
| 6 | 批量中有失败项 | 只处理 `results` 里 `ok: false` 的项，成功的不要重画 |
| 1 | 未预期的错误 | 把 `error.message` 原样告诉用户 |

## 4. 规则

- 不打印、不记录、不提交 `OPENAI_API_KEY`；不要用 `echo $OPENAI_API_KEY` 之类的方式检查它。
- 提示词不要包含内部系统名、客户数据、内网地址、源码或凭证。它们会被发送到 OpenAI。
- 失败就如实报告退出码和 `error.code`，不要把失败说成成功，也不要改用 SVG 或 HTML 冒充位图。
- 图里的文字有错，就改提示词后用新文件名重画；不要用 ImageMagick、Pillow、SVG 等去改已生成图片里的文字。
- 模型列表会变。默认模型不可用时报 4，按 `error.message` 让用户选择可用模型，并建议写进 `OPENAI_IMAGE_MODEL`。

## 5. 自检

修改脚本后运行：`node --test {baseDir}/scripts/test/image-gen.test.mjs`。测试用本地模拟服务，不需要 Key、不产生费用。
