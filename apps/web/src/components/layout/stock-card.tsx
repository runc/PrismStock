"use client";

import { Star, TrendingUp, TrendingDown } from "lucide-react";
import { Card } from "@prismstock/ui";
import { cn, formatNumber, formatPercent, getChangeColor } from "@/lib/utils";
import { useStockStore } from "@/store/stock-store";
import type { Stock } from "@prismstock/types";

interface StockCardProps {
  stock: Stock;
  compact?: boolean;
}

export function StockCard({ stock, compact = false }: StockCardProps) {
  const { setCurrentStock, addToWatchlist, removeFromWatchlist, watchlist } = useStockStore();
  const isInWatchlist = watchlist.some((s) => s.code === stock.code);
  const isPositive = stock.change > 0;
  const isNegative = stock.change < 0;

  const handleToggleWatchlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isInWatchlist) {
      removeFromWatchlist(stock.code);
    } else {
      addToWatchlist(stock);
    }
  };

  if (compact) {
    return (
      <Card
        className={cn(
          "p-3 cursor-pointer hover:bg-accent/50 transition-all",
          isPositive && "border-l-2 border-l-emerald-500",
          isNegative && "border-l-2 border-l-red-500"
        )}
        onClick={() => setCurrentStock(stock)}
      >
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-medium text-sm">{stock.name}</span>
              <span className="text-xs text-muted-foreground">{stock.code}</span>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className="font-mono font-semibold">{formatNumber(stock.price)}</span>
              <span className={cn("font-mono text-xs flex items-center", getChangeColor(stock.change))}>
                {isPositive ? <TrendingUp className="h-3 w-3 mr-0.5" /> : isNegative ? <TrendingDown className="h-3 w-3 mr-0.5" /> : null}
                {formatPercent(stock.changePercent)}
              </span>
            </div>
          </div>
          <button
            onClick={handleToggleWatchlist}
            className="p-1 hover:bg-accent rounded"
          >
            <Star
              className={cn("h-4 w-4", isInWatchlist ? "fill-yellow-500 text-yellow-500" : "text-muted-foreground")}
            />
          </button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-4 hover:border-accent transition-colors cursor-pointer">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-lg">{stock.name}</h3>
            <span className="text-sm text-muted-foreground">{stock.code}</span>
            <button
              onClick={handleToggleWatchlist}
              className="p-1 hover:bg-accent rounded"
            >
              <Star
                className={cn("h-4 w-4", isInWatchlist ? "fill-yellow-500 text-yellow-500" : "text-muted-foreground")}
              />
            </button>
          </div>
          <div className="flex items-baseline gap-3 mt-2">
            <span className="text-3xl font-mono font-bold">{formatNumber(stock.price)}</span>
            <div className={cn("flex items-center gap-1", getChangeColor(stock.change))}>
              {isPositive ? <TrendingUp className="h-5 w-5" /> : isNegative ? <TrendingDown className="h-5 w-5" /> : null}
              <span className="font-mono font-semibold">
                {isPositive ? "+" : ""}{formatNumber(stock.change)}
              </span>
              <span className="font-mono">
                ({formatPercent(stock.changePercent)})
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4 mt-4 pt-4 border-t">
        <div>
          <p className="text-xs text-muted-foreground">开盘</p>
          <p className="font-mono font-medium">{formatNumber(stock.open)}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">最高</p>
          <p className="font-mono font-medium text-emerald-500">{formatNumber(stock.high)}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">最低</p>
          <p className="font-mono font-medium text-red-500">{formatNumber(stock.low)}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">昨收</p>
          <p className="font-mono font-medium">{formatNumber(stock.close)}</p>
        </div>
      </div>
    </Card>
  );
}
