"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CandlestickChart,
  Target,
  History,
  Settings,
  Star,
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useStockStore } from "@/store/stock-store";
import { ScrollArea } from "@prismstock/ui";
import { StockCard } from "@/components/layout/stock-card";
import { SearchStock } from "@/components/layout/search-stock";

const navItems = [
  { href: "/", label: "行情概览", icon: BarChart3 },
  { href: "/analysis", label: "K线分析", icon: CandlestickChart },
  { href: "/predict", label: "因子预测", icon: Target },
  { href: "/review", label: "盘后复盘", icon: History },
  { href: "/settings", label: "设置", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { watchlist } = useStockStore();

  return (
    <aside className="w-64 border-r bg-card flex flex-col h-full">
      <div className="p-4 border-b">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <TrendingUp className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg">PrismStock</h1>
            <p className="text-xs text-muted-foreground">个股走势预测与复盘工具</p>
          </div>
        </div>
      </div>

      <div className="p-4">
        <SearchStock />
      </div>

      <nav className="px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg mb-1 transition-colors",
                isActive
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
              )}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="flex-1 border-t mt-4 pt-4">
        <div className="px-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-muted-foreground">自选股</h2>
          <Star className="h-4 w-4 text-yellow-500" />
        </div>
        <ScrollArea className="h-[300px] px-2 mt-2">
          {watchlist.length === 0 ? (
            <p className="text-sm text-muted-foreground px-3 py-4 text-center">
              暂无自选股
            </p>
          ) : (
            <div className="space-y-2">
              {watchlist.map((stock) => (
                <StockCard key={stock.code} stock={stock} compact />
              ))}
            </div>
          )}
        </ScrollArea>
      </div>

      <div className="p-4 border-t text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1">
            <TrendingUp className="h-3 w-3 text-emerald-500" /> 涨
          </span>
          <span className="flex items-center gap-1">
            <TrendingDown className="h-3 w-3 text-red-500" /> 跌
          </span>
          <span className="flex items-center gap-1">
            <Minus className="h-3 w-3" /> 平
          </span>
        </div>
      </div>
    </aside>
  );
}
