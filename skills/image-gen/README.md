# Image Gen 1.0.0

用 OpenAI Images API 生成图片的 Agent Skill，带一个零依赖的 Node 脚本。它只负责「画」：调用方给出提示词和输出路径，它把图片写到本地，并在标准输出返回 JSON。决定一篇文章配什么图、配几张，是 [article-illustrator](../article-illustrator/) 的事。

## 安装

1. 把整个 `image-gen` 目录（包括 `scripts/`）复制到 agent 的 skills 目录，或使用仓库根目录 README 里的 `npx skills add` 命令。
2. 确认 Node 18 及以上：`node --version`。
3. 设置环境变量 `OPENAI_API_KEY`。PowerShell 写入用户级环境变量：

   ```powershell
   [Environment]::SetEnvironmentVariable('OPENAI_API_KEY', '<你的 Key>', 'User')
   ```

   macOS / Linux 写进 shell 配置：`export OPENAI_API_KEY=...`。设置后重开终端或 IDE。不要把 Key 写进仓库或贴进对话。

可选：`OPENAI_BASE_URL`（代理或 OpenAI 兼容网关，需包含 `/v1`）、`OPENAI_IMAGE_MODEL`（默认 `gpt-image-2.5-flare`）。

## 使用示例

- `使用 image-gen，画一张 16:9 的封面：……，存到 imgs/cover.webp`
- 直接运行：`node scripts/image-gen.mjs --prompt "..." --out cover.webp --ar 16:9 --quality high`
- 只看会发出什么请求：加 `--dry-run`，不需要 Key、不产生费用。

完整的选项、批量文件格式和退出码见 [SKILL.md](SKILL.md)。

## 尺寸怎么算

`gpt-image-2` 系列支持自定义尺寸：宽高为 16 的倍数，长短边比不超过 3:1，最长边不超过 3840。脚本按比例和质量推算，例如 16:9 在 `medium` 下是 `1536x864`，在 `high` 下是 `2048x1152`。更早的模型只有 `1024x1024`、`1536x1024`、`1024x1536` 三种，脚本会取最接近的一个，并在结果里标记 `sizeAdjusted`。

## 测试

```bash
node --test scripts/test/image-gen.test.mjs
```

测试用本地模拟服务覆盖成功、重试、鉴权失败、内容审核拒绝、文件已存在和批量部分失败，不需要 Key。

## 设计参考

- [baoyu-image-gen](https://github.com/JimLiu/baoyu-skills)：画图层与配图工作流分离、提示词文件、批量与重试。
- [OpenAI Image generation 指南](https://developers.openai.com/api/docs/guides/image-generation)：模型、尺寸和质量参数。
