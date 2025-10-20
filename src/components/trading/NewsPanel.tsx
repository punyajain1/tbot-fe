'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Newspaper, ExternalLink, Search, RefreshCw } from 'lucide-react';
import { NewsArticle } from '@/types';
import { apiClient } from '@/lib/api/client';
import { formatTimeAgo, getSentimentColor } from '@/lib/utils';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05
    }
  }
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
};

export function NewsPanel() {
  const [cryptoNews, setCryptoNews] = useState<NewsArticle[]>([]);
  const [metalsNews, setMetalsNews] = useState<NewsArticle[]>([]);
  const [symbolNews, setSymbolNews] = useState<NewsArticle[]>([]);
  const [searchSymbol, setSearchSymbol] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('crypto');

  const fetchNews = async () => {
    try {
      setLoading(true);
      const [crypto, metals] = await Promise.all([
        apiClient.getNewsByCategory('crypto', 20),
        apiClient.getNewsByCategory('metals', 20)
      ]);
      setCryptoNews(crypto);
      setMetalsNews(metals);
    } catch (error) {
      console.error('Failed to fetch news:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSymbolNews = async (symbol: string) => {
    if (!symbol.trim()) return;
    
    try {
      const news = await apiClient.getNews(symbol.toUpperCase(), 15);
      setSymbolNews(news);
      setActiveTab('symbol');
    } catch (error) {
      console.error('Failed to fetch symbol news:', error);
    }
  };

  useEffect(() => {
    fetchNews();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchSymbol.trim()) {
      fetchSymbolNews(searchSymbol);
    }
  };

  const renderNewsGrid = (articles: NewsArticle[]) => {
    if (articles.length === 0) {
      return (
        <Card className="bg-card/50 backdrop-blur-sm">
          <CardContent className="text-center py-12">
            <Newspaper className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-medium mb-2">No News Available</h3>
            <p className="text-muted-foreground">No recent news articles found for this category.</p>
          </CardContent>
        </Card>
      );
    }

    return (
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        {articles.map((article) => (
          <motion.div key={article.id} variants={item}>
            <Card className="bg-card/50 backdrop-blur-sm hover:bg-card/70 transition-all duration-200 h-full">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-sm font-medium leading-tight line-clamp-2">
                    {article.title}
                  </CardTitle>
                  {article.sentimentLabel && (
                    <Badge 
                      variant="outline" 
                      className={`${getSentimentColor(article.sentimentLabel)} shrink-0`}
                    >
                      {article.sentimentLabel}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {article.description && (
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {article.description}
                  </p>
                )}
                
                <div className="flex flex-wrap gap-1">
                  {article.symbols.slice(0, 3).map((symbol) => (
                    <Badge key={symbol} variant="secondary" className="text-xs">
                      {symbol}
                    </Badge>
                  ))}
                  {article.symbols.length > 3 && (
                    <Badge variant="secondary" className="text-xs">
                      +{article.symbols.length - 3}
                    </Badge>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <span>{article.source}</span>
                    {article.sentimentScore && (
                      <span className={getSentimentColor(article.sentimentLabel)}>
                        {(article.sentimentScore * 100).toFixed(0)}%
                      </span>
                    )}
                  </div>
                  <span>{formatTimeAgo(article.publishedAt)}</span>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  className="w-full gap-2"
                  onClick={() => window.open(article.url, '_blank')}
                >
                  <ExternalLink className="h-3 w-3" />
                  Read Full Article
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>
    );
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Card className="bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <div className="h-6 w-32 bg-muted/50 rounded animate-pulse-subtle" />
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-48 bg-muted/50 rounded animate-pulse-subtle" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Header */}
      <motion.div variants={item}>
        <Card className="bg-card/50 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Newspaper className="h-5 w-5" />
              Market News
            </CardTitle>
            <div className="flex items-center gap-2">
              <form onSubmit={handleSearch} className="flex gap-2">
                <Input
                  placeholder="Search symbol news..."
                  value={searchSymbol}
                  onChange={(e) => setSearchSymbol(e.target.value)}
                  className="w-48"
                />
                <Button type="submit" size="sm" variant="outline" className="gap-2">
                  <Search className="h-4 w-4" />
                </Button>
              </form>
              <Button
                size="sm"
                variant="outline"
                onClick={fetchNews}
                className="gap-2"
              >
                <RefreshCw className="h-4 w-4" />
                Refresh
              </Button>
            </div>
          </CardHeader>
        </Card>
      </motion.div>

      {/* News Tabs */}
      <motion.div variants={item}>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-3 bg-muted/50">
            <TabsTrigger value="crypto">
              Crypto ({cryptoNews.length})
            </TabsTrigger>
            <TabsTrigger value="metals">
              Metals ({metalsNews.length})
            </TabsTrigger>
            <TabsTrigger value="symbol">
              {searchSymbol || 'Symbol'} ({symbolNews.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="crypto">
            {renderNewsGrid(cryptoNews)}
          </TabsContent>

          <TabsContent value="metals">
            {renderNewsGrid(metalsNews)}
          </TabsContent>

          <TabsContent value="symbol">
            {renderNewsGrid(symbolNews)}
          </TabsContent>
        </Tabs>
      </motion.div>
    </motion.div>
  );
}