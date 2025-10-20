'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  TrendingUp, 
  TrendingDown, 
  Wifi, 
  WifiOff, 
  Bot, 
  Wallet, 
  Eye, 
  Newspaper,
  Activity
} from 'lucide-react';
import { useWebSocket } from '@/hooks/useWebSocket';
import { PriceGrid } from '../trading/PriceGrid';
import { PortfolioOverview } from '../trading/PortfolioOverview';
import { WatchlistPanel } from '../trading/WatchlistPanel';
import { NewsPanel } from '../trading/NewsPanel';
import { AgentPanel } from '../trading/AgentPanel';
import { formatPrice, formatPercentage, getChangeColor } from '@/lib/utils';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
};

export function DashboardLayout() {
  const { connected, prices, subscribe, unsubscribe } = useWebSocket();
  const [activeTab, setActiveTab] = useState('overview');

  // Subscribe to key symbols on mount
  useEffect(() => {
    const symbols = ['BTC-USD', 'ETH-USD', 'SOL-USD', 'GC=F', 'SI=F'];
    subscribe(symbols);

    return () => {
      unsubscribe();
    };
  }, [subscribe, unsubscribe]);

  const keyPrices = ['BTC-USD', 'ETH-USD', 'SOL-USD'];
  const totalMarketValue = keyPrices.reduce((acc, symbol) => {
    const price = prices[symbol];
    return acc + (price?.price || 0);
  }, 0);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="border-b border-border/50 bg-card/50 backdrop-blur-xl sticky top-0 z-50"
      >
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Bot className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold tracking-tight">Trading Bot</h1>
                <p className="text-sm text-muted-foreground">Personal Dashboard</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {/* Connection Status */}
              <Badge variant={connected ? "default" : "destructive"} className="gap-1">
                {connected ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
                {connected ? 'Connected' : 'Disconnected'}
              </Badge>
              
              {/* Quick Stats */}
              <div className="hidden md:flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1">
                  <Activity className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Market:</span>
                  <span className="font-mono">{formatPrice(totalMarketValue)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="space-y-6"
        >
          {/* Quick Price Overview */}
          <motion.div variants={item}>
            <Card className="bg-card/50 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Market Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {keyPrices.map((symbol) => {
                    const price = prices[symbol];
                    return (
                      <div key={symbol} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                        <div>
                          <p className="font-medium">{symbol}</p>
                          <p className="text-2xl font-mono">{price ? formatPrice(price.price) : '---'}</p>
                        </div>
                        {price?.changePercent && (
                          <div className={`flex items-center gap-1 ${getChangeColor(price.changePercent)}`}>
                            {price.changePercent > 0 ? 
                              <TrendingUp className="h-4 w-4" /> : 
                              <TrendingDown className="h-4 w-4" />
                            }
                            <span className="font-mono text-sm">
                              {formatPercentage(price.changePercent)}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Main Dashboard Tabs */}
          <motion.div variants={item}>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
              <TabsList className="grid w-full grid-cols-5 bg-muted/50">
                <TabsTrigger value="overview" className="gap-2">
                  <Activity className="h-4 w-4" />
                  Overview
                </TabsTrigger>
                <TabsTrigger value="portfolio" className="gap-2">
                  <Wallet className="h-4 w-4" />
                  Portfolio
                </TabsTrigger>
                <TabsTrigger value="watchlist" className="gap-2">
                  <Eye className="h-4 w-4" />
                  Watchlist
                </TabsTrigger>
                <TabsTrigger value="news" className="gap-2">
                  <Newspaper className="h-4 w-4" />
                  News
                </TabsTrigger>
                <TabsTrigger value="agent" className="gap-2">
                  <Bot className="h-4 w-4" />
                  AI Agent
                </TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-4">
                <PriceGrid prices={prices} />
              </TabsContent>

              <TabsContent value="portfolio" className="space-y-4">
                <PortfolioOverview />
              </TabsContent>

              <TabsContent value="watchlist" className="space-y-4">
                <WatchlistPanel />
              </TabsContent>

              <TabsContent value="news" className="space-y-4">
                <NewsPanel />
              </TabsContent>

              <TabsContent value="agent" className="space-y-4">
                <AgentPanel />
              </TabsContent>
            </Tabs>
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
}