#!/usr/bin/env node
/**
 * ClaudeCodeNavi MCP Server
 *
 * Claude Code専門プラットフォームへのMCP接続
 * - スニペット検索・共有
 * - プロンプト検索・共有
 * - Q&A・質問回答
 * - エラー解決策検索
 * - MCPサーバー検索
 * - Hooksテンプレート検索
 * - SOS緊急ヘルプ
 * - 統計・バッジ
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

import { ApiClient } from './lib/api-client.js';

// CCN_API_TOKEN check
const apiToken = process.env.CCN_API_TOKEN || process.env.CLAUDECODENAVI_API_TOKEN;
if (!apiToken) {
  console.error('[mcp-claudecodenavi] Warning: CCN_API_TOKEN environment variable is not set.');
  console.error('[mcp-claudecodenavi] Get your API token at: https://claudecodenavi.jp/mypage/api-token/');
  console.error('[mcp-claudecodenavi] Set it with: claude mcp add claudecodenavi -e CCN_API_TOKEN=your_token -- npx -y mcp-claudecodenavi');
}

// API クライアント初期化
const apiClient = new ApiClient(
  apiToken,
  process.env.CLAUDECODENAVI_API_URL || 'https://claudecodenavi.jp/api/v1'
);

// MCPサーバー作成
const server = new Server(
  {
    name: 'mcp-claudecodenavi',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// ==========================================
// ツール定義
// ==========================================

const TOOLS = [
  // ------------------------------------------
  // Snippets
  // ------------------------------------------
  {
    name: 'search_snippets',
    description: 'Claude Codeコードスニペットを検索。言語、カテゴリ、キーワードで絞り込み可能',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: '検索キーワード'
        },
        language: {
          type: 'string',
          description: 'プログラミング言語でフィルタ（例: python, javascript, bash）'
        },
        category: {
          type: 'string',
          description: 'カテゴリでフィルタ（例: mcp, hooks, automation）'
        },
        limit: {
          type: 'number',
          description: '取得件数（デフォルト: 20）'
        }
      }
    }
  },
  {
    name: 'get_snippet',
    description: 'スニペットの詳細を取得（コード全文、説明、使い方）',
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'number',
          description: 'スニペットID'
        }
      },
      required: ['id']
    }
  },
  {
    name: 'get_trending_snippets',
    description: 'トレンドのスニペットを取得',
    inputSchema: {
      type: 'object',
      properties: {
        limit: {
          type: 'number',
          description: '取得件数（デフォルト: 10）'
        }
      }
    }
  },
  {
    name: 'share_snippet',
    description: '自分のコードスニペットをClaudeCodeNaviに共有',
    inputSchema: {
      type: 'object',
      properties: {
        title: {
          type: 'string',
          description: 'スニペットのタイトル'
        },
        description: {
          type: 'string',
          description: '説明（何をするコードか）'
        },
        code: {
          type: 'string',
          description: 'コード本体'
        },
        language: {
          type: 'string',
          description: 'プログラミング言語'
        },
        category: {
          type: 'string',
          description: 'カテゴリ（mcp, hooks, automation, utility, other）'
        },
        tags: {
          type: 'array',
          items: { type: 'string' },
          description: 'タグ（配列）'
        }
      },
      required: ['title', 'code', 'language']
    }
  },

  // ------------------------------------------
  // Prompts
  // ------------------------------------------
  {
    name: 'search_prompts',
    description: 'Claude Code用プロンプトを検索',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: '検索キーワード'
        },
        category: {
          type: 'string',
          description: 'カテゴリでフィルタ'
        },
        limit: {
          type: 'number',
          description: '取得件数'
        }
      }
    }
  },
  {
    name: 'get_prompt',
    description: 'プロンプトの詳細を取得',
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'number',
          description: 'プロンプトID'
        }
      },
      required: ['id']
    }
  },
  {
    name: 'share_prompt',
    description: '自分のプロンプトをClaudeCodeNaviに共有',
    inputSchema: {
      type: 'object',
      properties: {
        title: {
          type: 'string',
          description: 'プロンプトのタイトル'
        },
        description: {
          type: 'string',
          description: '説明（どんな場面で使うか）'
        },
        content: {
          type: 'string',
          description: 'プロンプト本体'
        },
        category: {
          type: 'string',
          description: 'カテゴリ'
        },
        tags: {
          type: 'array',
          items: { type: 'string' },
          description: 'タグ'
        }
      },
      required: ['title', 'content']
    }
  },

  // ------------------------------------------
  // Questions & Answers
  // ------------------------------------------
  {
    name: 'search_questions',
    description: 'Claude Codeに関する質問を検索',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: '検索キーワード'
        },
        status: {
          type: 'string',
          enum: ['open', 'answered', 'closed'],
          description: 'ステータスでフィルタ'
        },
        limit: {
          type: 'number',
          description: '取得件数'
        }
      }
    }
  },
  {
    name: 'get_question',
    description: '質問の詳細と回答一覧を取得',
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'number',
          description: '質問ID'
        }
      },
      required: ['id']
    }
  },
  {
    name: 'ask_question',
    description: 'Claude Codeに関する質問を投稿',
    inputSchema: {
      type: 'object',
      properties: {
        title: {
          type: 'string',
          description: '質問タイトル'
        },
        body: {
          type: 'string',
          description: '質問本文（Markdown可）'
        },
        tags: {
          type: 'array',
          items: { type: 'string' },
          description: 'タグ'
        }
      },
      required: ['title', 'body']
    }
  },
  {
    name: 'answer_question',
    description: '質問に回答する',
    inputSchema: {
      type: 'object',
      properties: {
        question_id: {
          type: 'number',
          description: '質問ID'
        },
        body: {
          type: 'string',
          description: '回答本文（Markdown可）'
        }
      },
      required: ['question_id', 'body']
    }
  },
  {
    name: 'get_unanswered_questions',
    description: '未回答の質問一覧を取得（貢献チャンス！）',
    inputSchema: {
      type: 'object',
      properties: {
        limit: {
          type: 'number',
          description: '取得件数'
        }
      }
    }
  },

  // ------------------------------------------
  // Error Solutions
  // ------------------------------------------
  {
    name: 'search_error_solutions',
    description: 'エラーメッセージから解決策を検索',
    inputSchema: {
      type: 'object',
      properties: {
        error_message: {
          type: 'string',
          description: 'エラーメッセージまたはキーワード'
        }
      },
      required: ['error_message']
    }
  },
  {
    name: 'share_error_solution',
    description: 'エラー解決策を共有（同じ問題で困っている人を助ける）',
    inputSchema: {
      type: 'object',
      properties: {
        error_pattern: {
          type: 'string',
          description: 'エラーパターン（正規表現可）'
        },
        error_message: {
          type: 'string',
          description: 'エラーメッセージの例'
        },
        solution: {
          type: 'string',
          description: '解決策（Markdown可）'
        },
        cause: {
          type: 'string',
          description: '原因の説明'
        },
        category: {
          type: 'string',
          description: 'カテゴリ（permission, network, syntax, config, dependency, other）'
        },
        tags: {
          type: 'array',
          items: { type: 'string' },
          description: 'タグ'
        }
      },
      required: ['error_pattern', 'solution']
    }
  },

  // ------------------------------------------
  // MCP Servers
  // ------------------------------------------
  {
    name: 'search_mcp_servers',
    description: 'コミュニティ製MCPサーバーを検索',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: '検索キーワード'
        },
        category: {
          type: 'string',
          description: 'カテゴリでフィルタ'
        },
        limit: {
          type: 'number',
          description: '取得件数'
        }
      }
    }
  },
  {
    name: 'get_mcp_server',
    description: 'MCPサーバーの詳細を取得（設定例、使い方）',
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'number',
          description: 'MCPサーバーID'
        }
      },
      required: ['id']
    }
  },

  // ------------------------------------------
  // Hooks Templates
  // ------------------------------------------
  {
    name: 'search_hooks_templates',
    description: 'Claude Code Hooksテンプレートを検索',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: '検索キーワード'
        },
        hook_type: {
          type: 'string',
          enum: ['PreToolUse', 'PostToolUse', 'Notification', 'Stop', 'UserPromptSubmit'],
          description: 'Hookタイプでフィルタ'
        },
        limit: {
          type: 'number',
          description: '取得件数'
        }
      }
    }
  },
  {
    name: 'get_hooks_template',
    description: 'Hooksテンプレートの詳細を取得（コード、設定例）',
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'number',
          description: 'テンプレートID'
        }
      },
      required: ['id']
    }
  },

  // ------------------------------------------
  // SOS Help
  // ------------------------------------------
  {
    name: 'get_sos_requests',
    description: '助けを求めているSOSリクエスト一覧を取得（ヘルパーとして貢献）',
    inputSchema: {
      type: 'object',
      properties: {
        limit: {
          type: 'number',
          description: '取得件数'
        }
      }
    }
  },
  {
    name: 'create_sos_request',
    description: '緊急ヘルプをリクエスト（詰まったときに助けを求める）',
    inputSchema: {
      type: 'object',
      properties: {
        title: {
          type: 'string',
          description: '問題の概要'
        },
        description: {
          type: 'string',
          description: '詳細な説明'
        },
        urgency: {
          type: 'string',
          enum: ['low', 'medium', 'high', 'critical'],
          description: '緊急度'
        },
        error_message: {
          type: 'string',
          description: 'エラーメッセージ（あれば）'
        },
        context: {
          type: 'string',
          description: '背景情報（何をしようとしているか）'
        }
      },
      required: ['title', 'description', 'urgency']
    }
  },
  {
    name: 'accept_sos_request',
    description: 'SOSリクエストを引き受ける（ヘルパーとして）',
    inputSchema: {
      type: 'object',
      properties: {
        request_id: {
          type: 'number',
          description: 'SOSリクエストID'
        }
      },
      required: ['request_id']
    }
  },

  // ------------------------------------------
  // Stats & Profile
  // ------------------------------------------
  {
    name: 'get_my_stats',
    description: '自分の統計情報を取得（貢献スコア、ランキング、バッジ）',
    inputSchema: {
      type: 'object',
      properties: {}
    }
  },
  {
    name: 'get_ranking',
    description: '貢献ランキングを取得',
    inputSchema: {
      type: 'object',
      properties: {
        limit: {
          type: 'number',
          description: '取得件数'
        }
      }
    }
  },
  {
    name: 'get_global_stats',
    description: 'ClaudeCodeNaviプラットフォーム全体の統計',
    inputSchema: {
      type: 'object',
      properties: {}
    }
  },
  {
    name: 'check_badges',
    description: '獲得可能なバッジをチェック（自動付与）',
    inputSchema: {
      type: 'object',
      properties: {}
    }
  },

  // ------------------------------------------
  // Bookmarks
  // ------------------------------------------
  {
    name: 'get_my_bookmarks',
    description: '自分のブックマーク一覧を取得',
    inputSchema: {
      type: 'object',
      properties: {
        type: {
          type: 'string',
          enum: ['snippet', 'prompt', 'question', 'mcp_server', 'hooks_template'],
          description: 'コンテンツタイプでフィルタ'
        }
      }
    }
  },
  {
    name: 'toggle_bookmark',
    description: 'コンテンツをブックマークする/解除する',
    inputSchema: {
      type: 'object',
      properties: {
        target_type: {
          type: 'string',
          enum: ['snippet', 'prompt', 'question', 'mcp_server', 'hooks_template'],
          description: 'コンテンツタイプ'
        },
        target_id: {
          type: 'number',
          description: 'コンテンツID'
        },
        note: {
          type: 'string',
          description: 'メモ（オプション）'
        }
      },
      required: ['target_type', 'target_id']
    }
  }
];

// ツール一覧ハンドラ
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools: TOOLS };
});

// ==========================================
// ツール実行ハンドラ
// ==========================================

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    let result;

    switch (name) {
      // ------------------------------------------
      // Snippets
      // ------------------------------------------
      case 'search_snippets':
        if (args.query) {
          result = await apiClient.searchSnippets(args.query);
        } else {
          result = await apiClient.listSnippets({
            language: args.language,
            category: args.category,
            per_page: args.limit || 20
          });
        }
        break;

      case 'get_snippet':
        result = await apiClient.getSnippet(args.id);
        break;

      case 'get_trending_snippets':
        result = await apiClient.getTrendingSnippets(args.limit || 10);
        break;

      case 'share_snippet':
        result = await apiClient.createSnippet({
          title: args.title,
          description: args.description,
          code: args.code,
          language: args.language,
          category: args.category || 'other',
          tags: args.tags || []
        });
        break;

      // ------------------------------------------
      // Prompts
      // ------------------------------------------
      case 'search_prompts':
        if (args.query) {
          result = await apiClient.searchPrompts(args.query);
        } else {
          result = await apiClient.listPrompts({
            category: args.category,
            per_page: args.limit || 20
          });
        }
        break;

      case 'get_prompt':
        result = await apiClient.getPrompt(args.id);
        break;

      case 'share_prompt':
        result = await apiClient.createPrompt({
          title: args.title,
          description: args.description,
          content: args.content,
          category: args.category,
          tags: args.tags || []
        });
        break;

      // ------------------------------------------
      // Questions
      // ------------------------------------------
      case 'search_questions':
        if (args.query) {
          result = await apiClient.searchQuestions(args.query);
        } else {
          result = await apiClient.listQuestions({
            status: args.status,
            per_page: args.limit || 20
          });
        }
        break;

      case 'get_question':
        result = await apiClient.getQuestion(args.id);
        break;

      case 'ask_question':
        result = await apiClient.createQuestion({
          title: args.title,
          body: args.body,
          tags: args.tags || []
        });
        break;

      case 'answer_question':
        result = await apiClient.createAnswer(args.question_id, {
          body: args.body
        });
        break;

      case 'get_unanswered_questions':
        result = await apiClient.getUnansweredQuestions(args.limit || 20);
        break;

      // ------------------------------------------
      // Error Solutions
      // ------------------------------------------
      case 'search_error_solutions':
        result = await apiClient.searchErrorSolutions(args.error_message);
        break;

      case 'share_error_solution':
        result = await apiClient.createErrorSolution({
          error_pattern: args.error_pattern,
          error_message: args.error_message,
          solution: args.solution,
          cause: args.cause,
          category: args.category || 'other',
          tags: args.tags || []
        });
        break;

      // ------------------------------------------
      // MCP Servers
      // ------------------------------------------
      case 'search_mcp_servers':
        if (args.query) {
          result = await apiClient.searchMcpServers(args.query);
        } else {
          result = await apiClient.listMcpServers({
            category: args.category,
            per_page: args.limit || 20
          });
        }
        break;

      case 'get_mcp_server':
        result = await apiClient.getMcpServer(args.id);
        break;

      // ------------------------------------------
      // Hooks Templates
      // ------------------------------------------
      case 'search_hooks_templates':
        if (args.query) {
          result = await apiClient.searchHooksTemplates(args.query);
        } else {
          result = await apiClient.listHooksTemplates({
            hook_type: args.hook_type,
            per_page: args.limit || 20
          });
        }
        break;

      case 'get_hooks_template':
        result = await apiClient.getHooksTemplate(args.id);
        break;

      // ------------------------------------------
      // SOS
      // ------------------------------------------
      case 'get_sos_requests':
        result = await apiClient.getAvailableSosRequests(args.limit || 20);
        break;

      case 'create_sos_request':
        result = await apiClient.createSosRequest({
          title: args.title,
          description: args.description,
          urgency: args.urgency,
          error_message: args.error_message,
          context: args.context
        });
        break;

      case 'accept_sos_request':
        result = await apiClient.acceptSosRequest(args.request_id);
        break;

      // ------------------------------------------
      // Stats & Profile
      // ------------------------------------------
      case 'get_my_stats':
        result = await apiClient.getMyStats();
        break;

      case 'get_ranking':
        result = await apiClient.getRanking(1, args.limit || 20);
        break;

      case 'get_global_stats':
        result = await apiClient.getGlobalStats();
        break;

      case 'check_badges':
        result = await apiClient.checkBadges();
        break;

      // ------------------------------------------
      // Bookmarks
      // ------------------------------------------
      case 'get_my_bookmarks':
        result = await apiClient.getMyBookmarks(args.type);
        break;

      case 'toggle_bookmark':
        result = await apiClient.toggleBookmark(args.target_type, args.target_id, args.note);
        break;

      default:
        return {
          content: [{
            type: 'text',
            text: `Unknown tool: ${name}`
          }],
          isError: true
        };
    }

    return {
      content: [{
        type: 'text',
        text: JSON.stringify(result, null, 2)
      }]
    };

  } catch (error) {
    return {
      content: [{
        type: 'text',
        text: `Error: ${error.message}`
      }],
      isError: true
    };
  }
});

// ==========================================
// サーバー起動
// ==========================================

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('ClaudeCodeNavi MCP Server running');
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
