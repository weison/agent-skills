# Agent Skills

A personal collection of reusable Agent Skills for AI-assisted software engineering.
面向 AI 协作开发、工程实践、技术复盘与知识沉淀的个人 Skills 工具集。

## Available skills / 技能列表

| Skill | Description |
| --- | --- |
| [tech-practice-journal](skills/tech-practice-journal/) | Convert real development experience into evidence-based Markdown and offline HTML articles. 将真实开发过程沉淀为图文并茂、新手也能顺着读的技术实践文章。默认一篇叙事版，证据放在文末附录。 |

## Installation / 安装

Install from `weison/agent-skills`:

```bash
npx skills add weison/agent-skills -s tech-practice-journal -g -a codex cursor claude-code
```

Or copy the entire `skills/tech-practice-journal` directory to your agent's skills directory. See the [skill README](skills/tech-practice-journal/README.md) for details.

## Usage / 使用

In the original development conversation, ask your agent:

> 使用 tech-practice-journal deep，结合本次对话、Git 变更与源码，生成图文并茂的技术实践复盘。

During development, use `checkpoint` to preserve key decisions and failed attempts. Available modes: `journal`, `checkpoint`, `quick`, `deep`, `publish`. 默认 `journal` 按现象、病因、转向、方案、验收来写。新手会卡住的专业名词在首次出现时附一句「（注释：……）」。只有明确要求验收记录时，才使用更密的技术附录形态，且不覆盖已有主稿。

- [Skill instructions](skills/tech-practice-journal/SKILL.md)
- [Example article (Markdown)](skills/tech-practice-journal/examples/websocket-example.md)
- [Offline HTML example](skills/tech-practice-journal/examples/websocket-example.html) (download or open locally)
- [Changelog](CHANGELOG.md)

## Privacy / 隐私

This repository contains instructions, templates and fictional examples only. Generated journals may contain confidential project information. Review and redact before publishing; do not automatically commit journals or private checkpoints to this repository.

## License / 许可证

Licensed under the [MIT License](LICENSE). / 本仓库采用 MIT 许可证。
