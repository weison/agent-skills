# Changelog

## 1.1.1

- 新手会卡住的专业名词、指标名和项目黑话，在首次出现处固定写成「名词（注释：一句人话）」。后文同一名词不重复注释。
- 注释通常一句，说明这个词在本文里的意思。定义不确定时不编造；项目自己的口径写成「本文口径」。
- 类比仍写在注释的下一句。脚注只用来区分容易认错的名字，不代替术语注释。
- HTML 用内联的 `.gloss` 显示这条注释。P95 延迟、召回率、LLM Function Call 只作为注释详略的写法示例。

## 1.1.0

- 默认文章改为问题驱动的叙事版：现象、病因、转向、方案、验收、教训。里程碑编号只放在人话标题的括号里。
- 开篇增加「三分钟读懂」。首次术语用人话解释，适合时加一句类比。易混术语用脚注。对外写「团队约定」。
- 有证据的否决路线集中成表，并把「方案被数据推翻」写成一段因果。记忆卡统一为「记住这一条」。
- 提交号、文件链接和合并流程放到同一篇附录。过密细节放进可跳过的进阶小框。
- 文末按本文证据写「如果你是新手，应该从哪里下手」，覆盖发现、规划与选型、验收中本文能支持的部分。主线未解决时单独交代下一步。
- 不默认另写一篇重复全文。用户明确要求验收记录时才使用技术附录形态。改写已有主稿时先复制为 `article.acceptance.md` 或 `article.previous.md`，不覆盖原文。
- 保留证据状态、测试环境不等于上线、没有同条件对照就不写快慢结论。

## 1.0.0

- Initial Tech Practice Journal skill: journal, checkpoint, quick, deep and publish modes.
- Evidence collection, technical writing and visualization references.
- Markdown and offline HTML templates and fictional WebSocket examples.
