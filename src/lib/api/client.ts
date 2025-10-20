import { 
  Price, 
  NewsArticle, 
  Portfolio, 
  PortfolioHolding,
  WatchlistItem, 
  AgentRecommendation, 
  ApiResponse 
} from '@/types';

const BASE_URL = 'http://localhost:3001/api';

class ApiClient {
  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    });

    const data: ApiResponse<T> = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Request failed');
    }

    return data.data!;
  }

  // Health check
  async healthCheck() {
    const response = await fetch('http://localhost:3001/health');
    return response.json();
  }

  // Price endpoints
  async getPrice(symbol: string): Promise<Price> {
    return this.request<Price>(`/prices/${symbol}`);
  }

  async getPriceHistory(symbol: string, period: '1d' | '7d' | '30d' = '7d') {
    return this.request<{ symbol: string; period: string; prices: Price[] }>(
      `/prices/${symbol}/history?period=${period}`
    );
  }

  async getCryptoPrices(): Promise<Price[]> {
    return this.request<Price[]>('/prices/category/crypto');
  }

  async getMetalPrices(): Promise<Price[]> {
    return this.request<Price[]>('/prices/category/metals');
  }

  // News endpoints
  async getNews(symbol: string, limit = 10): Promise<NewsArticle[]> {
    return this.request<NewsArticle[]>(`/news/${symbol}?limit=${limit}`);
  }

  async getNewsByCategory(category: 'crypto' | 'metals', limit = 20): Promise<NewsArticle[]> {
    return this.request<NewsArticle[]>(`/news/category/${category}?limit=${limit}`);
  }

  async updateSentiment(articleId: string) {
    return this.request<{ message: string }>(`/news/sentiment/${articleId}`);
  }

  // Portfolio endpoints
  async addHolding(symbol: string, quantity: number, avgPrice: number, userId = 'default_user') {
    return this.request<PortfolioHolding>('/portfolio/add', {
      method: 'POST',
      body: JSON.stringify({ symbol, quantity, avgPrice, userId }),
    });
  }

  async getPortfolio(userId = 'default_user'): Promise<Portfolio> {
    return this.request<Portfolio>(`/portfolio?userId=${userId}`);
  }

  async removeHolding(symbol: string, userId = 'default_user') {
    return this.request<{ message: string }>(`/portfolio/${symbol}?userId=${userId}`, {
      method: 'DELETE',
    });
  }

  // Watchlist endpoints
  async addToWatchlist(symbol: string, userId = 'default_user') {
    return this.request<WatchlistItem>('/watchlist/add', {
      method: 'POST',
      body: JSON.stringify({ symbol, userId }),
    });
  }

  async getWatchlist(userId = 'default_user'): Promise<WatchlistItem[]> {
    return this.request<WatchlistItem[]>(`/watchlist?userId=${userId}`);
  }

  async removeFromWatchlist(symbol: string, userId = 'default_user') {
    return this.request<{ message: string }>(`/watchlist/${symbol}?userId=${userId}`, {
      method: 'DELETE',
    });
  }

  // AI Agent endpoints
  async analyzeSymbol(symbol: string, userId = 'default_user') {
    return this.request<{
      symbol: string;
      currentPrice: number;
      recommendation: AgentRecommendation;
      timestamp: string;
    }>('/agent/analyze', {
      method: 'POST',
      body: JSON.stringify({ symbol, userId }),
    });
  }

  async chatWithAgent(message: string, context?: Record<string, unknown>) {
    return this.request<{ response: string }>('/agent/chat', {
      method: 'POST',
      body: JSON.stringify({ message, context }),
    });
  }

  async getRecommendations(symbol?: string, limit = 10): Promise<AgentRecommendation[]> {
    const params = new URLSearchParams();
    if (symbol) params.append('symbol', symbol);
    if (limit) params.append('limit', limit.toString());
    
    return this.request<AgentRecommendation[]>(`/agent/recommendations?${params}`);
  }
}

export const apiClient = new ApiClient();