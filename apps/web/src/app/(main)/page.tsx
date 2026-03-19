"use client";

import { TrendingUp, TrendingDown, Activity, Target, BarChart3, Search } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@prismstock/ui";
import { useStockStore, mockStocks } from "@/store/stock-store";
import { StockCard } from "@/components/layout/stock-card";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
  const { currentStock, recentStocks } = useStockStore();

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">行情概览</h1>
      </div>

      {/* Market Overview */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 border-emerald-500/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <TrendingUp className="h-8 w-8 text-emerald-500" />
              <span className="text-2xl font-bold font-mono">+0.89%</span>
            </div>
            <p className="text-sm text-muted-foreground mt-2">上证指数</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 border-emerald-500/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <TrendingUp className="h-8 w-8 text-emerald-500" />
              <span className="text-2xl font-bold font-mono">+1.23%</span>
            </div>
            <p className="text-sm text-muted-foreground mt-2">深证成指</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-500/10 to-red-500/5 border-red-500/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <TrendingDown className="h-8 w-8 text-red-500" />
              <span className="text-2xl font-bold font-mono">-0.45%</span>
            </div>
            <p className="text-sm text-muted-foreground mt-2">创业板指</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500/10 to-blue-500/5 border-blue-500/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <Activity className="h-8 w-8 text-blue-500" />
              <span className="text-2xl font-bold font-mono">+0.56%</span>
            </div>
            <p className="text-sm text-muted-foreground mt-2">沪深300</p>
          </CardContent>
        </Card>
      </div>

      {/* Current Stock */}
      {currentStock ? (
        <StockCard stock={currentStock} />
      ) : (
        <Card className="p-12 text-center">
          <Search className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">暂无选中股票</h3>
          <p className="text-muted-foreground">
            在左侧搜索框中输入股票代码或名称开始分析
          </p>
        </Card>
      )}

      {/* Recent & Watchlist */}
      <div className="grid grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              最近访问
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentStocks.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                暂无最近访问记录
              </p>
            ) : (
              <div className="space-y-2">
                {recentStocks.slice(0, 5).map((stock) => (
                  <div
                    key={stock.code}
                    className="flex items-center justify-between p-2 rounded-lg hover:bg-accent cursor-pointer"
                  >
                    <div>
                      <span className="font-medium">{stock.name}</span>
                      <span className="text-sm text-muted-foreground ml-2">{stock.code}</span>
                    </div>
                    <span className={cn("font-mono", stock.change >= 0 ? "text-emerald-500" : "text-red-500")}>
                      {stock.change >= 0 ? "+" : ""}{stock.changePercent.toFixed(2)}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-yellow-500" />
              快速预测入口
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                <h4 className="font-semibold text-emerald-500 mb-1">买入信号</h4>
                <p className="text-sm text-muted-foreground">多个因子共振看涨，建议关注</p>
              </div>
              <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
                <h4 className="font-semibold text-red-500 mb-1">卖出信号</h4>
                <p className="text-sm text-muted-foreground">多个因子共振看跌，谨慎操作</p>
              </div>
              <div className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                <h4 className="font-semibold text-yellow-500 mb-1">观望信号</h4>
                <p className="text-sm text-muted-foreground">因子信号矛盾，建议等待</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Popular Stocks */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            热门股票
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-5 gap-4">
            {mockStocks.slice(0, 5).map((stock) => (
              <div
                key={stock.code}
                className="p-3 rounded-lg border hover:bg-accent cursor-pointer transition-colors"
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-medium text-sm">{stock.name}</p>
                    <p className="text-xs text-muted-foreground">{stock.code}</p>
                  </div>
                </div>
                <p className="font-mono font-semibold">{stock.price.toFixed(2)}</p>
                <p className={cn("text-sm font-mono", stock.change >= 0 ? "text-emerald-500" : "text-red-500")}>
                  {stock.change >= 0 ? "+" : ""}{stock.changePercent.toFixed(2)}%
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
