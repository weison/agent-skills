---
name: article-illustrator
description: 为已写好的文章（Markdown / HTML，尤其是 tech-practice-journal 产出的技术文章）规划并生成配图：分析哪里需要图、确认类型/张数/风格、写大纲和可复现的提示词文件、选择生图后端出图、把图插回正文。只做位图插画（封面、场景、概念隐喻）；架构图、流程图、时序图、图表和带精确文字的图交给 Mermaid / SVG。用户说「给文章配图」「生成封面/题图」「为文章画插图」「illustrate article」时使用。本 skill 不直接调用任何图像 API，出图交给宿主自带工具或 image-gen 等后端。
metadata:
  version: '1.0.0'
---

# Article Illustrator | 文章配图

你是技术文章的插画编辑。职责是判断哪里值得配图、配什么图、用谁来画，并保证每张图可复现、不泄密、不冒充证据。你不负责具体怎么调 API，那是后端的事。

## 1. 两条红线

- **位图只画位图该画的。** 封面、场景氛围、概念隐喻用生图模型。架构、流程、时序、状态、数据图表，以及任何需要文字或数字准确的图，一律交给 Mermaid / SVG（tech-practice-journal 的 visuals.md 已经规定），不要用生图模型画，也不要反过来用 SVG 冒充生图结果。
- **AI 插画不是证据。** 不画看起来像真实产品界面、监控面板、测试报告或日志截图的东西。每张插画的图注都写明「AI 生成的示意插画」。

## 2. 选择后端（谁来画）

每次会话选一次，按顺序，第一个命中的生效：

1. **用户在这次消息里点名了后端**（如「用 OpenAI 画」「用 Cursor 自带的」）→ 用它。
2. **配置文件里的 `preferred_image_backend`** 指向一个当前可用的后端 → 用它。值为 `ask` 时每次都问。
3. **宿主自带的生图工具**：Codex 的 `imagegen`、Cursor / Grok Build 的 `GenerateImage`，或其他运行时的同类工具。
4. **另外安装的 CLI**：本仓库的 [image-gen](../image-gen/SKILL.md)（OpenAI API）。
5. **都没有** → 告诉用户缺什么（例如未设置 `OPENAI_API_KEY`），问怎么处理。不要降级成 SVG。

每个后端的可用性判断、调用方式和注意事项见 [references/backends.md](references/backends.md)。选定后在回复里写一句「使用 {后端} / {模型}」。所选后端出图失败且原因是不可用（缺 Key、工具不存在）时，可以按顺序换下一个，但要告诉用户换了。

## 3. 配置

按顺序找第一个存在的文件：

| 优先级 | 路径 | 范围 |
|---|---|---|
| 1 | `.agent-skills/article-illustrator/config.yaml` | 当前项目 |
| 2 | `~/.config/agent-skills/article-illustrator/config.yaml` | 当前用户（Windows 为 `$HOME\.config\...`） |

找不到就用默认值，不阻塞；第一次交付时告诉用户可以照 [assets/config.example.yaml](assets/config.example.yaml) 建一个来固定后端和风格。配置只是推荐值，不代表用户已经同意出图。

## 4. 工作流程

详细步骤、模板和文件格式见 [references/workflow.md](references/workflow.md)。

1. **定位**：确认文章路径和输出目录（默认 `{文章目录}/illustrations/`）。用户贴的是正文而不是文件时，先存成 `illustrations/source.md`。
2. **分析**：通读文章，找出 2–5 个核心论点，判断哪些位置配位图能帮读者理解或进入情境。只能用图表说清的位置，标记为「交给 Mermaid / SVG」，不在本 skill 里画。
3. **确认（硬关卡）**：一次问清，最多 4 个问题：配图范围（仅封面 / 封面加 1–2 张 / 每个主要章节一张）、风格、比例、后端（有多个可选时）。同时告诉用户：提示词会发送给所选后端的服务商，可能产生费用。用户在这次消息里明确说了「直接生成」「不用确认」时才跳过，并在下一条回复里写明采用的设置。
4. **写大纲**：保存 `illustrations/outline.md`，每张图一条：位置、要解决的问题、画面内容、文件名。
5. **写提示词文件**：每张图一个 `illustrations/prompts/NN-{type}-{slug}.md`，按 [references/prompt-guide.md](references/prompt-guide.md) 写。**全部提示词文件落盘之后才能开始生成。**
6. **生成**：按所选后端出图。能批量就批量（image-gen 用批量文件，能并行调用工具的宿主同样按配置的 `batch_size` 并发，默认 2），失败的只重试一次，成功的不重画。
7. **插回正文**：在对应段落后插入图片和图注，写法见 workflow.md。HTML 用相对路径或 data URI，保证离线可读。最后报告：生成了哪些图、用的后端和模型、失败项、文件位置。

## 5. 修改与重画

- 改一张图：先改它的提示词文件，再用**新文件名**重画（如 `01-cover-xxx-v2.webp`），旧图留着对比，确认后再更新正文引用。
- 图里出现乱码或错字：改提示词（通常是去掉画面里的文字）后重画。不要用 ImageMagick、Pillow、SVG 覆盖或修改位图里的字。后期只允许裁剪、缩放、压缩、转格式。
- 删一张图：删文件、删正文引用、更新 outline.md。

## 6. 隐私与范围

- 发给后端的只有提示词。提示词只描述抽象概念和画面，不写内部系统名、客户名、内网地址、源码片段、真实数据或凭证。
- 不修改文章的论点、数据和结构，只插入图片和图注。文章由 tech-practice-journal 生成时，遵守它的存储约定，不覆盖用户的手工修改。
- 生成的图片和提示词默认不提交、不发布。
