# Tech Practice Journal 1.3.0

面向 AI 协作开发的个人技术实践手记。标准 Agent Skills 目录，无需安装第三方 Skill 或运行脚本。默认中文输出。

默认读者是有工程背景的新手：文章按「现象 → 病因 → 转向 → 方案 → 验收 → 教训」来写，证据和提交索引留在同一篇附录里。新手会卡住的专业名词，在首次出现处写成「（注释：一句人话）」。它仍然区分已验证、用户陈述、推断和待验证。

默认把核心机制、反馈和易混职责画成正文图解；已有图可补充，但读者不用跳出去才能懂。外部生成封面或场景位图仍是可选项。[读者走读与回归样例](references/reader-walkthrough.md) 提供正文、代码和图文的一套共同验收。

## 安装

解压后，将完整的 `tech-practice-journal` 目录（包括 references 和 assets）复制到：

- Codex / Cursor 个人全局：`~/.agents/skills/tech-practice-journal/`
- Codex / Cursor 项目：`<repo>/.agents/skills/tech-practice-journal/`
- Claude Code 个人：`~/.claude/skills/tech-practice-journal/`

Windows 的 `~` 对应 PowerShell `$HOME`。macOS/Linux 使用终端 `~`。如果列表未更新，重新打开 IDE 或会话。不同客户端的技能入口可能不同；可以直接在聊天中明确说“使用 tech-practice-journal”。

## 使用示例

- `使用 tech-practice-journal，将本次开发过程沉淀为技术实践文章。`
- `使用 tech-practice-journal checkpoint，记录刚才选择统一任务状态容器的原因与代价。`
- `使用 tech-practice-journal deep，复盘本次 WebSocket 断线重连功能，结合当前对话与实际代码。`
- `使用 tech-practice-journal quick，只做 Markdown 速记。`
- `使用 tech-practice-journal publish，将本次记录另存为脱敏公开版。`
- `使用 tech-practice-journal，这篇只要验收记录，不要另写一篇叙事全文。`
- `使用 tech-practice-journal 写完后，用 article-illustrator 配一张封面。`（需另装 [article-illustrator](../article-illustrator/)）

在 Codex 中可通过技能选择器或 `$tech-practice-journal` 调用（若客户端支持）；Cursor 中通过 `/` 菜单选择；Claude Code 可尝试 `/tech-practice-journal`。优先在实现功能的原会话中调用。如果换会话，需提供相关记录、commit 范围或 checkpoint。Skill 不会自行获取不可访问的聊天历史，也不会自动保存过程。

## 产出

默认保存于当前仓库 `docs/tech-journal/`，也可明确指定私人知识库路径（需要 IDE 具备写入权限）。一次实践默认一篇叙事版：`article.md` 是主稿，`article.html` 是离线阅读版。提交号和文件链接在文末附录。

只有明确要求验收记录时，才使用更密的验收形态。该任务还没有主稿时，验收记录就写在 `article.md`。叙事主稿已经存在时，另存 `article.acceptance.md`，不覆盖原文件，也不把正文再抄一遍。用户要求改写已有主稿时，先把原文复制为 `article.acceptance.md`（用户认定它是验收记录）或 `article.previous.md`（不是验收记录），再写新主稿。本 skill 不会因为版本更新去改写已经保存的文章。

企业项目注意仓库与公司信息管理规范，默认不提交或发布。示例为虚构的教学案例，不代表真实项目状态。

## 设计参考

本 Skill 独立编写，不依赖以下工具，借鉴它们的工作流程思路：
- https://github.com/mattpocock/skills — retro、grill-with-docs
- https://github.com/pedronauck/skills/blob/main/skills/mine/writing-tech-post/SKILL.md — 技术叙事与证据
- https://github.com/nicobailon/visual-explainer — 可视化 HTML
- https://github.com/championswimmer/tech-doc-skills — 图表与技术研究
- https://agentskills.io/specification — Skill 目录及元数据规范

## 验收提示

首次使用后检查：文章是否从用户可见的现象写起，而不是按内部里程碑编号流水账；新手会卡住的专业名词首次出现有没有 `（注释：……）`，后文有没有重复注释；被否掉的路线有没有证据；测试环境的结果有没有被写成可以上线；HTML 是否无需联网显示图表；已有文章是否保持原样；业务代码是否保持不变。Skill 是指令集，不保证所有模型每次完美执行，必要时要求按交付检查表复核。
