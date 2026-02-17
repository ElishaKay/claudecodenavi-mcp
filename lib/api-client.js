/**
 * ClaudeCodeNavi API Client
 *
 * REST APIへの接続を管理
 */

const DEFAULT_BASE_URL = 'https://claudecodenavi.jp/api/v1';

export class ApiClient {
  constructor(apiToken, baseUrl = DEFAULT_BASE_URL) {
    this.apiToken = apiToken;
    this.baseUrl = baseUrl;
  }

  /**
   * APIリクエスト実行
   */
  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };

    if (this.apiToken) {
      headers['Authorization'] = `Bearer ${this.apiToken}`;
    }

    const fetchOptions = {
      method: options.method || 'GET',
      headers,
    };

    if (options.body) {
      fetchOptions.body = JSON.stringify(options.body);
    }

    try {
      const response = await fetch(url, fetchOptions);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || `API Error: ${response.status}`);
      }

      return data;
    } catch (error) {
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        throw new Error(`Network error: Unable to connect to ${this.baseUrl}`);
      }
      throw error;
    }
  }

  // ==========================================
  // Snippets API
  // ==========================================

  async listSnippets(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/snippets.php${query ? '?' + query : ''}`);
  }

  async getSnippet(id) {
    return this.request(`/snippets.php?id=${id}`);
  }

  async createSnippet(data) {
    return this.request('/snippets.php', {
      method: 'POST',
      body: data,
    });
  }

  async searchSnippets(query) {
    return this.request(`/snippets.php?action=search&q=${encodeURIComponent(query)}`);
  }

  async getTrendingSnippets(limit = 10) {
    return this.request(`/snippets.php?action=trending&limit=${limit}`);
  }

  // ==========================================
  // Prompts API
  // ==========================================

  async listPrompts(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/prompts.php${query ? '?' + query : ''}`);
  }

  async getPrompt(id) {
    return this.request(`/prompts.php?id=${id}`);
  }

  async createPrompt(data) {
    return this.request('/prompts.php', {
      method: 'POST',
      body: data,
    });
  }

  async searchPrompts(query) {
    return this.request(`/prompts.php?action=search&q=${encodeURIComponent(query)}`);
  }

  async getPromptCategories() {
    return this.request('/prompts.php?action=categories');
  }

  // ==========================================
  // Questions API
  // ==========================================

  async listQuestions(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/questions.php${query ? '?' + query : ''}`);
  }

  async getQuestion(id) {
    return this.request(`/questions.php?id=${id}`);
  }

  async createQuestion(data) {
    return this.request('/questions.php', {
      method: 'POST',
      body: data,
    });
  }

  async createAnswer(questionId, data) {
    return this.request(`/questions.php?id=${questionId}&action=answer`, {
      method: 'POST',
      body: data,
    });
  }

  async searchQuestions(query) {
    return this.request(`/questions.php?action=search&q=${encodeURIComponent(query)}`);
  }

  async getUnansweredQuestions(limit = 20) {
    return this.request(`/questions.php?action=unanswered&limit=${limit}`);
  }

  // ==========================================
  // Error Solutions API
  // ==========================================

  async searchErrorSolutions(query) {
    return this.request(`/error-solutions.php?action=search&q=${encodeURIComponent(query)}`);
  }

  async getErrorSolution(id) {
    return this.request(`/error-solutions.php?id=${id}`);
  }

  async createErrorSolution(data) {
    return this.request('/error-solutions.php', {
      method: 'POST',
      body: data,
    });
  }

  // ==========================================
  // MCP Servers API
  // ==========================================

  async listMcpServers(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/mcp-servers.php${query ? '?' + query : ''}`);
  }

  async getMcpServer(id) {
    return this.request(`/mcp-servers.php?id=${id}`);
  }

  async searchMcpServers(query) {
    return this.request(`/mcp-servers.php?action=search&q=${encodeURIComponent(query)}`);
  }

  // ==========================================
  // Hooks Templates API
  // ==========================================

  async listHooksTemplates(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/hooks-templates.php${query ? '?' + query : ''}`);
  }

  async getHooksTemplate(id) {
    return this.request(`/hooks-templates.php?id=${id}`);
  }

  async searchHooksTemplates(query) {
    return this.request(`/hooks-templates.php?action=search&q=${encodeURIComponent(query)}`);
  }

  // ==========================================
  // SOS API
  // ==========================================

  async getAvailableSosRequests(limit = 20) {
    return this.request(`/sos.php?action=available&limit=${limit}`);
  }

  async getSosRequest(id) {
    return this.request(`/sos.php?id=${id}`);
  }

  async createSosRequest(data) {
    return this.request('/sos.php', {
      method: 'POST',
      body: data,
    });
  }

  async acceptSosRequest(requestId) {
    return this.request('/sos.php?action=accept', {
      method: 'POST',
      body: { request_id: requestId },
    });
  }

  async completeSosRequest(requestId, resolutionNote) {
    return this.request('/sos.php?action=complete', {
      method: 'POST',
      body: { request_id: requestId, resolution_note: resolutionNote },
    });
  }

  async getMySosRequests() {
    return this.request('/sos.php?action=my-requests');
  }

  async getMySosHelps() {
    return this.request('/sos.php?action=my-helps');
  }

  // ==========================================
  // Social API
  // ==========================================

  async toggleLike(targetType, targetId) {
    return this.request('/social.php?action=like', {
      method: 'POST',
      body: { target_type: targetType, target_id: targetId },
    });
  }

  async toggleBookmark(targetType, targetId, note = null) {
    return this.request('/social.php?action=bookmark', {
      method: 'POST',
      body: { target_type: targetType, target_id: targetId, note },
    });
  }

  async getMyBookmarks(targetType, page = 1) {
    return this.request(`/social.php?action=bookmarks&target_type=${targetType}&page=${page}`);
  }

  async toggleFollow(userId) {
    return this.request('/social.php?action=follow', {
      method: 'POST',
      body: { user_id: userId },
    });
  }

  async getFollowing() {
    return this.request('/social.php?action=following');
  }

  async getFollowers() {
    return this.request('/social.php?action=followers');
  }

  // ==========================================
  // Stats API
  // ==========================================

  async getMyStats() {
    return this.request('/stats.php');
  }

  async getUserStats(userId) {
    return this.request(`/stats.php?user_id=${userId}`);
  }

  async getRanking(page = 1, perPage = 20) {
    return this.request(`/stats.php?action=ranking&page=${page}&per_page=${perPage}`);
  }

  async getMyRank() {
    return this.request('/stats.php?action=my-rank');
  }

  async getGlobalStats() {
    return this.request('/stats.php?action=global');
  }

  // ==========================================
  // Badges API
  // ==========================================

  async listBadges(grouped = false) {
    return this.request(`/badges.php${grouped ? '?grouped=true' : ''}`);
  }

  async getMyBadges() {
    return this.request('/badges.php?action=my');
  }

  async checkBadges() {
    return this.request('/badges.php?action=check', { method: 'POST' });
  }
}
