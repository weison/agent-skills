# 生图后端

article-illustrator 不直接调用图像 API。这里记录每个后端怎么判断可用、怎么调用、有什么限制。选择顺序见 SKILL.md 第 2 节。

## 配置值与后端名

| `preferred_image_backend` | 含义 |
|---|---|
| `auto`（默认） | 跳过第 2 步，按「宿主自带 → image-gen」自动选 |
| `host` | 固定用宿主自带工具；当前宿主没有时按 `auto` 继续 |
| `image-gen` | 固定用 image-gen（OpenAI API）。想要精确尺寸、指定模型、费用可追溯时选它 |
| `ask` | 每次都问用户 |

用户口头点名时，「OpenAI」「API」「image-gen」都指 image-gen；「Cursor 自带」「Codex 自带」「宿主」指宿主自带工具。

## 宿主自带：Codex `imagegen`

- **可用判断**：可用 skills / tools 列表里有 `imagegen`。
- **调用**：把提示词文件的正文、目标比例和输出路径交给它。它若把图存在别处，复制到 outline.md 里约定的路径。
- **说明**：走的是 Codex / ChatGPT 订阅额度，不需要 `OPENAI_API_KEY`。不要把 Codex 的登录凭证填进 `OPENAI_API_KEY`，两者不是一回事。

## 宿主自带：Cursor / Grok Build `GenerateImage`

- **可用判断**：工具列表里有 `GenerateImage`（在 Cursor 中它可能位于按需加载的内置工具里，先查看它的参数说明再调用）。
- **调用**：没有比例参数，把比例写进描述，例如在提示词末尾加 `Aspect ratio 16:9, landscape composition.`。有参考图时用它的参考图参数。
- **落盘**：图片保存在工具自己的目录里。生成后把文件复制到约定路径（如 `illustrations/01-cover-xxx.png`），并确认文件存在。
- **限制**：模型、质量和精确尺寸由宿主决定，报告里写「模型由宿主决定」。用户要求精确尺寸或指定模型时，改用 image-gen。

## 其他宿主

运行时有同类原生工具（如 Hermes 的 `image_generate`）就按同样方式使用：提示词来自提示词文件，比例写进描述，结果复制到约定路径。Claude Code 目前没有自带生图工具，会落到 image-gen。

## CLI：image-gen（OpenAI API）

- **可用判断**，三项都满足才算可用：
  1. 找得到脚本：优先同仓库的 `../image-gen/scripts/image-gen.mjs`，其次是已安装 skills 目录下的 `image-gen/scripts/image-gen.mjs`。
  2. `node --version` ≥ 18。
  3. Key 已设置，但不打印：`node -e "process.exit(process.env.OPENAI_API_KEY ? 0 : 1)"` 退出码为 0。
- **调用**：先读 [image-gen 的 SKILL.md](../../image-gen/SKILL.md)。多张图时按 workflow.md 生成 `illustrations/batch.json`，先加 `--dry-run` 核对尺寸，再正式运行：

  ```bash
  node <image-gen 目录>/scripts/image-gen.mjs --batch illustrations/batch.json --jobs <batch_size>
  ```

  `batch_size` 取配置值，默认 2。OpenAI 低等级账号的出图速率限制较紧，频繁遇到 429 时调小。

- **结果**：解析标准输出的 JSON。退出码 6 表示有失败项，只处理 `ok: false` 的那几张；重跑同一个批量文件会自动跳过已生成的图片。退出码 3 是 Key 问题，不要重试。
- **模型与质量**：配置里的 `openai_model` 和 `quality` 通过 `--model`、`--quality` 传入。草稿用 `medium`，用户确认构图后定稿可以用 `high` 重画（新文件名）。
