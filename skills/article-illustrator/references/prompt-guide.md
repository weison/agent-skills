# 提示词写法

提示词用英文写（各家模型对英文的理解更稳定），图注和 alt 用文章的语言。

## 结构

按这个顺序写成一段，每部分一两句：

1. **主体**：画面里有什么，具体到物体和动作。
2. **构图**：视角、主体位置、留白（封面要给标题留空间时写明哪一侧留白）。
3. **风格**：从下面的风格表选一个，照抄它的描述词。
4. **配色与光线**：配色方案、明暗、氛围。
5. **约束**：默认加 `No text, no letters, no numbers, no logos, no watermarks.`，以及要避免的东西。

## 三种插画类型

| 类型 | 用在哪 | 写法要点 |
|---|---|---|
| `cover` | 文章封面 / 题图 | 一个清楚的视觉中心，概括全文主题；比例 16:9；一侧留白放标题 |
| `scene` | 引出问题现场、交代情境 | 具体的场景和人物状态（深夜排查、交接会议），人物不画具体长相 |
| `concept` | 抽象概念的隐喻 | 画概念背后的关系，不画字面意思。例如「技术债」画成越堆越高、摇摇欲坠的积木，而不是画一张欠条 |

## 风格表

| 风格键 | 描述词（照抄进提示词） | 适合 |
|---|---|---|
| `editorial-flat` | `editorial flat illustration, clean geometric shapes, subtle grain texture, limited palette` | 大多数技术文章，默认推荐 |
| `isometric` | `isometric 3D illustration, soft shadows, clean pastel materials, miniature diorama feel` | 系统、平台、基础设施类主题 |
| `hand-drawn` | `hand-drawn sketch illustration, ink lines with light watercolor wash, notebook feel` | 学习笔记、复盘、经验分享 |
| `minimal-line` | `minimal line art, single continuous stroke, lots of white space, one accent color` | 偏思考、方法论的短文 |
| `cinematic` | `cinematic digital painting, dramatic lighting, shallow depth of field` | 故事性强的开篇场景；少用，容易喧宾夺主 |

一篇文章的所有插画用同一个风格和配色，保持一致。

## 配色

`default`（风格自带）、`calm`（`muted blues and teal, soft neutral background`）、`warm`（`warm amber and coral accents on cream background`）、`dark`（`deep navy background with neon cyan accents`）。和 tech-practice-journal 的 HTML 一起用时，`calm` 与模板的蓝色系最协调。

## 发送前的脱敏检查

提示词会发送给后端服务商。写完逐条检查，有一条不满足就改：

- 没有公司名、产品名、内部系统名、项目代号、人名。
- 没有内网地址、仓库路径、源码、日志原文、真实数据或指标。
- 用通用说法替代专有名词，例如把「XX 订单中心」写成 `an order processing service`。

## 示例

```text
A small friendly robot receiving a glowing task card from two simple human silhouettes at a desk,
a dashed path connecting them to a stack of neatly organized folders in the background.
Wide composition with the subject on the right third and generous empty space on the left for a title.
Editorial flat illustration, clean geometric shapes, subtle grain texture, limited palette.
Muted blues and teal on a soft neutral background, calm morning light.
No text, no letters, no numbers, no logos, no watermarks. No realistic UI screenshots.
```

## 常见问题

- **画面里出现乱码文字**：约束里已写 `No text` 仍出现时，删掉提示词里所有可能被画成文字的东西（屏幕内容、标签、招牌），改成 `blank screen`、`abstract shapes`。
- **太像真实界面**：去掉 `dashboard`、`screenshot` 之类的词，换成抽象图形描述。
- **风格不统一**：所有提示词里的风格和配色描述逐字一致。
