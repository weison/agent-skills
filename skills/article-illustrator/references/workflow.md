# 配图工作流细则

## 目录结构

默认输出在文章同级的 `illustrations/`，用户或配置可以改。

```text
{文章目录}/
  article.md
  article.html                     # 有的话
  illustrations/
    outline.md                     # 配图大纲
    prompts/
      01-cover-agent-handoff.md    # 每张图一个提示词文件
      02-scene-debug-night.md
    batch.json                     # 仅 image-gen 后端需要
    01-cover-agent-handoff.webp
    02-scene-debug-night.webp
```

文件名：`NN-{type}-{slug}.{ext}`。`NN` 按在文章里出现的顺序编号，`type` 取 `cover` / `scene` / `concept`，`slug` 用 2–4 个英文单词的 kebab-case。文件已存在且不是同一张图时，在 slug 后加 `-v2`、`-v3`，不覆盖。

## 第 2 步：分析要回答的问题

逐个候选位置回答三个问题，三个都是「是」才配位图：

1. 读者读到这里会不会想「这是什么场景、什么感觉」，而不是「这个结构 / 数据是什么」？
2. 去掉文字也能看懂画面要表达的意思吗？
3. 画面不会被误认为真实界面、真实数据或真实事件吗？

问题是「结构 / 流程 / 数据」时，在 outline.md 里记为「交给 Mermaid / SVG」，由文章作者或 tech-practice-journal 处理。

推荐密度：短文或速记只配封面；常规技术文章封面加 1–2 张；长文每个主要章节最多一张。宁少勿多。

## 第 3 步：确认问题模板

用宿主的提问工具一次问完（没有提问工具就列编号让用户回复）：

| 问题 | 选项（第一个为推荐） |
|---|---|
| 配图范围 | 封面加 1–2 张章节插画 / 仅封面 / 每个主要章节一张 |
| 风格 | 见 prompt-guide.md 的风格表，按文章类型推荐一个放第一位 |
| 比例 | 封面 16:9，章节插画 4:3 / 全部 16:9 / 其他 |
| 后端 | 只在有多个可用后端且配置没固定时问 |

问题里一并说明：提示词会发送给所选后端的服务商，可能产生费用。

## 第 4 步：outline.md 模板

```markdown
---
article: ../article.md
style: editorial-flat
palette: default
backend: image-gen
model: gpt-image-2.5-flare
count: 3
---

## 01-cover-agent-handoff
- 位置：标题下方
- 要解决的问题：让读者一眼知道这篇讲「人和 agent 交接任务」
- 画面：……
- 文件：01-cover-agent-handoff.webp

## 02-scene-debug-night
- 位置：「问题现场」一节第一段之后
- ……

## 交给 Mermaid / SVG（不在本 skill 里画）
- 「重连流程」：时序图
```

## 第 5 步：提示词文件模板

头信息里 `aspect_ratio`、`quality`、`size`、`model` 会被 image-gen 读取；其余键是备注，后端会忽略。正文写法见 prompt-guide.md。

```markdown
---
type: cover
slug: agent-handoff
aspect_ratio: 16:9
quality: medium
position: 标题下方
---
<按 prompt-guide.md 写的完整英文提示词>
```

提示词文件是复现记录：换后端、重画、改风格都从它出发，不要在调用时临时拼一段没有落盘的提示词。

## 第 6 步：image-gen 批量文件

由 outline.md 和 prompts/ 生成，路径相对 `illustrations/`：

```json
{
  "tasks": [
    { "promptFile": "prompts/01-cover-agent-handoff.md", "out": "01-cover-agent-handoff.webp" },
    { "promptFile": "prompts/02-scene-debug-night.md", "out": "02-scene-debug-night.webp" }
  ]
}
```

宿主自带工具没有批量接口：能并行调用工具就按 `batch_size` 分组并行，否则逐张生成。每张生成后确认文件确实存在于约定路径。

## 第 7 步：插回正文

Markdown，插在对应段落之后：

```markdown
![两个人形图标把一张任务卡片交给一个小机器人](illustrations/01-cover-agent-handoff.webp)

*图：人和 agent 交接任务。AI 生成的示意插画，不代表真实界面。*
```

- `alt` 写画面里实际有什么，给读不到图的人看；图注写它在文中的作用。
- 封面放在标题下方、「三分钟读懂」之前。

HTML 使用文章模板已有的 `figure` 样式：

```html
<figure>
  <img src="illustrations/01-cover-agent-handoff.webp" alt="两个人形图标把一张任务卡片交给一个小机器人" loading="lazy">
  <figcaption>图 · 人和 agent 交接任务。AI 生成的示意插画，不代表真实界面。</figcaption>
</figure>
```

HTML 要求离线可读：默认用相对路径，并告诉用户 `article.html` 要和 `illustrations/` 目录一起移动；用户需要单文件 HTML 时，把图片转成 data URI 内嵌（单张建议不超过 500 KB，超过就先转 WebP 或缩小尺寸）。Markdown 始终用相对路径。

## 交付报告

一段话加一个短列表：生成了几张、各插在哪里、使用的后端和模型、失败项和原因、提示词与图片所在目录。没有实际打开预览时，写明「未预览」。
