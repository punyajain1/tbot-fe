'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Eye, Trash2, TrendingUp, TrendingDown } from 'lucide-react';
import { WatchlistItem } from '@/types';
import { apiClient } from '@/lib/api/client';
import { useWebSocket } from '@/hooks/useWebSocket';
import { formatPrice, formatPercentage, getChangeColor, formatTimeAgo } from '@/lib/utils';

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

export function WatchlistPanel() {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newSymbol, setNewSymbol] = useState('');
  const { prices, subscribe, getPrice } = useWebSocket();

  const fetchWatchlist = useCallback(async () => {
    try {
      setLoading(true);
      const data = await apiClient.getWatchlist();
      setWatchlist(data);
      
      // Subscribe to prices for watchlist symbols
      const symbols = data.map(item => item.symbol);
      if (symbols.length > 0) {
        subscribe(symbols);
      }
    } catch (error) {
      console.error('Failed to fetch watchlist:', error);
    } finally {
      setLoading(false);
    }
  }, [subscribe]);

  useEffect(() => {
    fetchWatchlist();
  }, [fetchWatchlist]);

  const handleAddSymbol = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSymbol.trim()) return;

    try {
      await apiClient.addToWatchlist(newSymbol.toUpperCase());
      setNewSymbol('');
      setShowAddDialog(false);
      fetchWatchlist();
    } catch (error) {
      console.error('Failed to add to watchlist:', error);
    }
  };

  const handleRemoveSymbol = async (symbol: string) => {
    try {
      await apiClient.removeFromWatchlist(symbol);
      fetchWatchlist();
    } catch (error) {
      console.error('Failed to remove from watchlist:', error);
    }
  };

  const handleRefreshPrice = (symbol: string) => {
    getPrice(symbol);
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Card className="bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <div className="h-6 w-32 bg-muted/50 rounded animate-pulse-subtle" />
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-32 bg-muted/50 rounded animate-pulse-subtle" />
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
              <Eye className="h-5 w-5" />
              Watchlist ({watchlist.length})
            </CardTitle>
            <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-2">
                  <Plus className="h-4 w-4" />
                  Add Symbol
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Symbol to Watchlist</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleAddSymbol} className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Symbol</label>
                    <Input
                      placeholder="e.g., BTC-USD, AAPL, GC=F"
                      value={newSymbol}
                      onChange={(e) => setNewSymbol(e.target.value)}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full">
                    Add to Watchlist
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </CardHeader>
        </Card>
      </motion.div>

      {/* Watchlist Grid */}
      {watchlist.length > 0 ? (
        <motion.div variants={item} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {watchlist.map((item) => {
            const price = prices[item.symbol];
            const changeColor = getChangeColor(price?.changePercent || null);

            return (
              <Card key={item.id} className="bg-card/50 backdrop-blur-sm hover:bg-card/70 transition-all duration-200 group">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{item.symbol}</CardTitle>
                    <div className="flex items-center gap-2">
                      {price?.changePercent && (
                        <Badge variant="outline" className={`gap-1 ${changeColor}`}>
                          {price.changePercent > 0 ? (
                            <TrendingUp className="h-3 w-3" />
                          ) : (
                            <TrendingDown className="h-3 w-3" />
                          )}
                          {formatPercentage(price.changePercent)}
                        </Badge>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleRemoveSymbol(item.symbol)}
                        className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-2xl font-mono font-bold group-hover:scale-105 transition-transform">
                      {price ? formatPrice(price.price) : 'Loading...'}
                    </p>
                    {price && (
                      <p className="text-xs text-muted-foreground">
                        Updated {formatTimeAgo(price.timestamp)}
                      </p>
                    )}
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-xs text-muted-foreground">
                      Added {formatTimeAgo(item.createdAt)}
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleRefreshPrice(item.symbol)}
                      className="h-7 text-xs"
                    >
                      Refresh
                    </Button>
                  </div>

                  {price?.volume && (
                    <div className="text-xs text-muted-foreground">
                      <span>Volume: </span>
                      <span className="font-mono">{price.volume.toLocaleString()}</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </motion.div>
      ) : (
        <motion.div variants={item}>
          <Card className="bg-card/50 backdrop-blur-sm">
            <CardContent className="text-center py-12">
              <Eye className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium mb-2">No Symbols in Watchlist</h3>
              <p className="text-muted-foreground mb-4">
                Start tracking your favorite symbols by adding them to your watchlist.
              </p>
              <Button onClick={() => setShowAddDialog(true)} className="gap-2">
                <Plus className="h-4 w-4" />
                Add Your First Symbol
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </motion.div>
  );
}