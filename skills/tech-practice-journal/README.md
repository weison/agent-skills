# Tech Practice Journal 1.0.0

面向 AI 协作开发的个人技术实践手记。标准 Agent Skills 目录，无需安装第三方 Skill 或运行脚本。默认中文输出。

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

在 Codex 中可通过技能选择器或 `$tech-practice-journal` 调用（若客户端支持）；Cursor 中通过 `/` 菜单选择；Claude Code 可尝试 `/tech-practice-journal`。优先在实现功能的原会话中调用。如果换会话，需提供相关记录、commit 范围或 checkpoint。Skill 不会自行获取不可访问的聊天历史，也不会自动保存过程。

## 产出

默认保存于当前仓库 `docs/tech-journal/`，也可明确指定私人知识库路径（需要 IDE 具备写入权限）。Markdown 是主稿，HTML 是离线阅读版。企业项目注意仓库与公司信息管理规范，默认不提交或发布。示例为虚构的教学案例，不代表真实项目状态。

## 设计参考

本 Skill 独立编写，不依赖以下工具，借鉴它们的工作流程思路：
- https://github.com/mattpocock/skills — retro、grill-with-docs
- https://github.com/pedronauck/skills/blob/main/skills/mine/writing-tech-post/SKILL.md — 技术叙事与证据
- https://github.com/nicobailon/visual-explainer — 可视化 HTML
- https://github.com/championswimmer/tech-doc-skills — 图表与技术研究
- https://agentskills.io/specification — Skill 目录及元数据规范

## 验收提示

首次使用后检查：文章是否真实反映当时的决策；是否引用实际代码；未测量收益是否明确标注；HTML 是否无需联网显示图表；业务代码是否保持不变。Skill 是指令集，不保证所有模型每次完美执行，必要时要求按交付检查表复核。
