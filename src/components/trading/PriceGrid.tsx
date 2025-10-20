'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Price } from '@/types';
import { formatPrice, formatPercentage, formatLargeNumber, getChangeColor, formatTimeAgo } from '@/lib/utils';
import { useIsClient } from '@/hooks/useIsClient';

interface PriceGridProps {
  prices: Record<string, Price>;
}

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
  hidden: { opacity: 0, scale: 0.95 },
  show: { opacity: 1, scale: 1 }
};

export function PriceGrid({ prices }: PriceGridProps) {
  const isClient = useIsClient();
  const priceEntries = Object.entries(prices);

  if (priceEntries.length === 0) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i} className="bg-card/50 backdrop-blur-sm">
            <CardHeader className="pb-2">
              <div className="h-4 w-20 bg-muted/50 rounded animate-pulse-subtle" />
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="h-8 w-32 bg-muted/50 rounded animate-pulse-subtle" />
              <div className="h-4 w-16 bg-muted/50 rounded animate-pulse-subtle" />
              <div className="h-3 w-24 bg-muted/50 rounded animate-pulse-subtle" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const sortedPrices = priceEntries.sort(([, a], [, b]) => {
    const aChange = a.changePercent || 0;
    const bChange = b.changePercent || 0;
    return Math.abs(bChange) - Math.abs(aChange);
  });

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
    >
      {sortedPrices.map(([symbol, price]) => {
        const changeColor = getChangeColor(price.changePercent);
        const TrendIcon = price.changePercent === null ? Minus : 
                         price.changePercent > 0 ? TrendingUp : TrendingDown;

        return (
          <motion.div key={symbol} variants={item}>
            <Card className="bg-card/50 backdrop-blur-sm hover:bg-card/70 transition-all duration-200 group">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {symbol}
                  </CardTitle>
                  <Badge variant="outline" className={`gap-1 ${changeColor}`}>
                    <TrendIcon className="h-3 w-3" />
                    {formatPercentage(price.changePercent)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-2xl font-mono font-bold group-hover:scale-105 transition-transform">
                    {formatPrice(price.price)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {isClient ? formatTimeAgo(price.timestamp) : 'Recently'}
                  </p>
                </div>
                
                <div className="flex justify-between text-xs text-muted-foreground">
                  {price.volume && (
                    <div>
                      <span className="text-muted-foreground/80">Volume:</span>
                      <span className="ml-1 font-mono">{formatLargeNumber(price.volume)}</span>
                    </div>
                  )}
                  {price.marketCap && (
                    <div>
                      <span className="text-muted-foreground/80">MCap:</span>
                      <span className="ml-1 font-mono">{formatLargeNumber(price.marketCap)}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </motion.div>
  );
}