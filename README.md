# @claudecodenavi/mcp

ClaudeCodeNavi.jp MCP server for Claude Code.

## Setup

1. Create an account at [ClaudeCodeNavi](https://claudecodenavi.jp)
2. Get your API token at [マイページ → MCPサーバー](https://claudecodenavi.jp/mypage/api-token/)
3. Tell Claude Code:

> 「npx -y @claudecodenavi/mcp をMCPサーバーとして追加して。環境変数CCN_API_TOKENに（コピーしたトークン）を設定して」

Or manually:

```bash
claude mcp add claudecodenavi -e CCN_API_TOKEN=your_token -- npx -y @claudecodenavi/mcp
```

## Hosted deployment

A hosted deployment is available on [Fronteir AI](https://fronteir.ai/mcp/claudecodenavi-claudecodenavi-mcp).

## Features

- Post articles directly from CLI
- Search community articles as a knowledge base during development
- Create Q&A, snippets, prompts, and more

## Migration from mcp-claudecodenavi

This package was previously published as `mcp-claudecodenavi`. Update your config:

```diff
- "args": ["-y", "mcp-claudecodenavi"]
+ "args": ["-y", "@claudecodenavi/mcp"]
```

## License

MIT
