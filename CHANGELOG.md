# Changelog

## wangchu-reporting

- 从 [Terencesun/wangchu-reporting](https://github.com/Terencesun/wangchu-reporting/commit/5d2741693ce07ba105699e88fb6892b6486cb43f) 同步王处汇报法，支持按听众和目的撰写述职、年终总结与项目复盘稿，附带离线校验脚本和评分样例。

## character-consistency 1.0.0

- 新增人物一致性 skill，涵盖角色参考图筛选、静帧与视频提示词模板、关键帧验收，以及五官漂移、服装变色等问题的排查步骤。

## article-illustrator 1.1.0 / tech-practice-journal 1.3.0

- 从核心机制、反馈分支和易混边界识别配图机会，按正文锚点记录新增、复用与未覆盖。
- 精确图解随正文离线交付；有需要才为封面、场景选择生图后端。确认、费用和脱敏规则不变。
- 增加成品核对和跨体裁回归样例；不按章节数量凑图。
- 从读者问题按时间推进；加入正文断链、协议示例闭合、图文同名和离线代码显示的交付检查。

## article-illustrator 1.0.0

- 新增文章配图 skill，只负责「怎么配图」：分析哪里需要图、确认范围和风格、写 `outline.md` 和逐张提示词文件、出图后插回正文。
- 后端按固定顺序选择：本次消息点名的后端 → 配置文件 `preferred_image_backend` → 宿主自带工具（Codex `imagegen`、Cursor / Grok Build `GenerateImage`）→ image-gen → 询问用户。
- 只画封面、场景和概念插画；结构、流程、数据和带精确文字的图交给 Mermaid / SVG。图注标明 AI 生成，不画成真实界面。
- 提示词全部落盘后才出图；付费出图前确认；失败只重试一次；图里文字有错就重画，不修补位图；提示词发送前做脱敏检查。

## image-gen 1.0.0

- 新增调用 OpenAI Images API 的零依赖 Node CLI，只负责「谁来画」。
- 支持单张、批量（跳过已生成的图片）和 `--dry-run`；按比例和质量推算符合 gpt-image-2 系列限制的尺寸，旧模型取最接近的固定尺寸。
- 标准输出固定为 JSON，退出码区分参数错误、鉴权、API 错误、超时和批量部分失败；只对限流、5xx、网络错误重试。Key 只从环境变量读取，不出现在输出里。
- 附带用本地模拟服务运行的测试，不需要 Key。

## tech-practice-journal 1.2.0

- 用户要求配图或封面时，文章写完后交给 article-illustrator；不主动配图，不用 SVG 冒充位图。
- 存储目录增加 `illustrations/`；visuals.md 增加「封面与插画」一节，说明插画不承载结论、图注标明 AI 生成。

## tech-practice-journal 1.1.1

- 新手会卡住的专业名词、指标名和项目黑话，在首次出现处固定写成「名词（注释：一句人话）」。后文同一名词不重复注释。
- 注释通常一句，说明这个词在本文里的意思。定义不确定时不编造；项目自己的口径写成「本文口径」。
- 类比仍写在注释的下一句。脚注只用来区分容易认错的名字，不代替术语注释。
- HTML 用内联的 `.gloss` 显示这条注释。P95 延迟、召回率、LLM Function Call 只作为注释详略的写法示例。

## tech-practice-journal 1.1.0

- 默认文章改为问题驱动的叙事版：现象、病因、转向、方案、验收、教训。里程碑编号只放在人话标题的括号里。
- 开篇增加「三分钟读懂」。首次术语用人话解释，适合时加一句类比。易混术语用脚注。对外写「团队约定」。
- 有证据的否决路线集中成表，并把「方案被数据推翻」写成一段因果。记忆卡统一为「记住这一条」。
- 提交号、文件链接和合并流程放到同一篇附录。过密细节放进可跳过的进阶小框。
- 文末按本文证据写「如果你是新手，应该从哪里下手」，覆盖发现、规划与选型、验收中本文能支持的部分。主线未解决时单独交代下一步。
- 不默认另写一篇重复全文。用户明确要求验收记录时才使用技术附录形态。改写已有主稿时先复制为 `article.acceptance.md` 或 `article.previous.md`，不覆盖原文。
- 保留证据状态、测试环境不等于上线、没有同条件对照就不写快慢结论。

## tech-practice-journal 1.0.0

- Initial Tech Practice Journal skill: journal, checkpoint, quick, deep and publish modes.
- Evidence collection, technical writing and visualization references.
- Markdown and offline HTML templates and fictional WebSocket examples.
