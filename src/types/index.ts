export interface Price {
  id: string;
  symbol: string;
  price: number;
  volume: number | null;
  changePercent: number | null;
  marketCap: number | null;
  timestamp: string;
  createdAt: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  description: string | null;
  content: string | null;
  url: string;
  source: string;
  publishedAt: string;
  symbols: string[];
  sentimentScore: number | null;
  sentimentLabel: string | null;
  createdAt: string;
}

export interface PortfolioHolding {
  id: string;
  userId: string;
  symbol: string;
  quantity: number;
  avgPrice: number;
  createdAt: string;
  updatedAt: string;
  // Calculated fields
  currentPrice?: number;
  currentValue?: number;
  totalCost?: number;
  profitLoss?: number;
  profitLossPercent?: number;
}

export interface PortfolioSummary {
  totalHoldings: number;
  totalValue: number;
  totalCost: number;
  totalProfitLoss: number;
  totalProfitLossPercent: number;
}

export interface Portfolio {
  holdings: PortfolioHolding[];
  summary: PortfolioSummary;
}

export interface WatchlistItem {
  id: string;
  userId: string;
  symbol: string;
  createdAt: string;
}

export interface AgentRecommendation {
  id?: string;
  symbol: string;
  action: 'BUY' | 'SELL' | 'HOLD';
  confidence: number;
  reasoning: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  timeframe: 'SHORT_TERM' | 'MEDIUM_TERM' | 'LONG_TERM';
  priceAtRecommendation?: number;
  targets?: {
    entry: number;
    stopLoss: number;
    takeProfit: number;
  };
  timestamp?: string;
  createdAt?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface PriceUpdate {
  symbol: string;
  price: number;
  changePercent: number | null;
  timestamp: string;
}

export interface ChartDataPoint {
  timestamp: string;
  price: number;
  volume?: number;
}