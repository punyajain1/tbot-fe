'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, TrendingUp, TrendingDown, Trash2, Wallet } from 'lucide-react';
import { Portfolio } from '@/types';
import { apiClient } from '@/lib/api/client';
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

export function PortfolioOverview() {
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [addForm, setAddForm] = useState({
    symbol: '',
    quantity: '',
    avgPrice: ''
  });

  const fetchPortfolio = async () => {
    try {
      setLoading(true);
      const data = await apiClient.getPortfolio();
      setPortfolio(data);
    } catch (error) {
      console.error('Failed to fetch portfolio:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPortfolio();
  }, []);

  const handleAddHolding = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.addHolding(
        addForm.symbol.toUpperCase(),
        parseFloat(addForm.quantity),
        parseFloat(addForm.avgPrice)
      );
      setAddForm({ symbol: '', quantity: '', avgPrice: '' });
      setShowAddDialog(false);
      fetchPortfolio();
    } catch (error) {
      console.error('Failed to add holding:', error);
    }
  };

  const handleRemoveHolding = async (symbol: string) => {
    try {
      await apiClient.removeHolding(symbol);
      fetchPortfolio();
    } catch (error) {
      console.error('Failed to remove holding:', error);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Card className="bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <div className="h-6 w-32 bg-muted/50 rounded animate-pulse-subtle" />
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="space-y-2">
                  <div className="h-4 w-20 bg-muted/50 rounded animate-pulse-subtle" />
                  <div className="h-8 w-24 bg-muted/50 rounded animate-pulse-subtle" />
                </div>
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
      {/* Portfolio Summary */}
      <motion.div variants={item}>
        <Card className="bg-card/50 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Wallet className="h-5 w-5" />
              Portfolio Summary
            </CardTitle>
            <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-2">
                  <Plus className="h-4 w-4" />
                  Add Holding
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Holding</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleAddHolding} className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Symbol</label>
                    <Input
                      placeholder="e.g., BTC-USD"
                      value={addForm.symbol}
                      onChange={(e) => setAddForm(prev => ({ ...prev, symbol: e.target.value }))}
                      required
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Quantity</label>
                    <Input
                      type="number"
                      step="any"
                      placeholder="0.0"
                      value={addForm.quantity}
                      onChange={(e) => setAddForm(prev => ({ ...prev, quantity: e.target.value }))}
                      required
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Average Price</label>
                    <Input
                      type="number"
                      step="any"
                      placeholder="0.00"
                      value={addForm.avgPrice}
                      onChange={(e) => setAddForm(prev => ({ ...prev, avgPrice: e.target.value }))}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full">
                    Add Holding
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            {portfolio && (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Total Holdings</p>
                  <p className="text-2xl font-bold">{portfolio.summary.totalHoldings}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Value</p>
                  <p className="text-2xl font-bold font-mono">{formatPrice(portfolio.summary.totalValue)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Cost</p>
                  <p className="text-2xl font-bold font-mono">{formatPrice(portfolio.summary.totalCost)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">P&L</p>
                  <div className={`text-2xl font-bold font-mono ${getChangeColor(portfolio.summary.totalProfitLoss)}`}>
                    {formatPrice(portfolio.summary.totalProfitLoss)}
                    <span className="text-sm ml-2">
                      ({formatPercentage(portfolio.summary.totalProfitLossPercent)})
                    </span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Holdings List */}
      {portfolio && portfolio.holdings.length > 0 ? (
        <motion.div variants={item} className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {portfolio.holdings.map((holding) => (
            <Card key={holding.id} className="bg-card/50 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{holding.symbol}</CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant={holding.profitLoss && holding.profitLoss > 0 ? "default" : "destructive"}>
                      {holding.profitLoss && holding.profitLoss > 0 ? (
                        <TrendingUp className="h-3 w-3 mr-1" />
                      ) : (
                        <TrendingDown className="h-3 w-3 mr-1" />
                      )}
                      {formatPercentage(holding.profitLossPercent || 0)}
                    </Badge>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleRemoveHolding(holding.symbol)}
                      className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Quantity</p>
                    <p className="font-mono">{holding.quantity}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Avg Price</p>
                    <p className="font-mono">{formatPrice(holding.avgPrice)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Current Price</p>
                    <p className="font-mono">{holding.currentPrice ? formatPrice(holding.currentPrice) : 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Current Value</p>
                    <p className="font-mono">{holding.currentValue ? formatPrice(holding.currentValue) : 'N/A'}</p>
                  </div>
                </div>
                <div className="pt-2 border-t">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">P&L:</span>
                    <span className={`font-mono font-bold ${getChangeColor(holding.profitLoss || 0)}`}>
                      {holding.profitLoss ? formatPrice(holding.profitLoss) : 'N/A'}
                    </span>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground">
                  Added {formatTimeAgo(holding.createdAt)}
                </div>
              </CardContent>
            </Card>
          ))}
        </motion.div>
      ) : (
        <motion.div variants={item}>
          <Card className="bg-card/50 backdrop-blur-sm">
            <CardContent className="text-center py-12">
              <Wallet className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium mb-2">No Holdings</h3>
              <p className="text-muted-foreground mb-4">Start building your portfolio by adding your first holding.</p>
              <Button onClick={() => setShowAddDialog(true)} className="gap-2">
                <Plus className="h-4 w-4" />
                Add Your First Holding
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </motion.div>
  );
}