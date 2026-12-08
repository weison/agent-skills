# Article Illustrator 1.1.0

给文章配图的 Agent Skill。它把「怎么配图」和「谁来画」分开：本 skill 找出读者会卡住的段落，按视觉覆盖表制作、复用并验收图解。只有需要生成封面或场景位图时，才调用宿主自带的生图工具或 [image-gen](../image-gen/)（OpenAI API）。

先判断图要解释的关系，再选媒介：架构、反馈回路、时序和精确文字用 Mermaid / SVG，可离线完成；封面、场景、概念隐喻可用位图。不是每节都要画。详见 [回归样例](references/regression-cases.md)。

## 安装

把整个 `article-illustrator` 目录（包括 `references/` 和 `assets/`）复制到 agent 的 skills 目录。想用 OpenAI API 出图时，同时安装 `image-gen` 并设置 `OPENAI_API_KEY`，见 [image-gen 的 README](../image-gen/README.md)。

## 后端选择顺序

1. 这次消息里点名的后端
2. 配置文件里的 `preferred_image_backend`
3. 宿主自带工具：Codex `imagegen`、Cursor / Grok Build `GenerateImage`
4. 另外安装的 CLI：`image-gen`
5. 都没有就询问用户

在 Cursor、Codex 里第 3 步通常会先命中。需要精确尺寸、指定模型或核对费用时，在配置里写 `preferred_image_backend: image-gen`，或在消息里说「用 OpenAI 画」。

## 配置

可选。复制 [assets/config.example.yaml](assets/config.example.yaml) 到 `.agent-skills/article-illustrator/config.yaml`（项目）或 `~/.config/agent-skills/article-illustrator/config.yaml`（个人），固定后端、风格、比例和模型。

## 使用示例

- `使用 article-illustrator，给 docs/tech-journal/2026-12-08-xxx/article.md 配图`
- `给这篇文章生成一张封面，用 OpenAI 画，风格 hand-drawn`
- `第 2 张图里有乱码，去掉画面里的文字重画`

## 产出

```text
{文章目录}/illustrations/
  outline.md        配图大纲
  prompts/          每张图的提示词文件（复现记录）
  batch.json        仅 image-gen 后端
  NN-{type}-{slug}.webp
```

AI 位图的图注会写明「AI 生成的示意插画」；精确图提供可访问标题、描述或等价文本。生成的图片和提示词默认不提交。

## 设计参考

- [baoyu-article-illustrator](https://github.com/JimLiu/baoyu-skills)：后端选择顺序、先落盘提示词、确认关卡、批量与重试、不修补位图文字。
- [tech-practice-journal](../tech-practice-journal/)：图是认知工具、证据诚实、HTML 离线可读。
