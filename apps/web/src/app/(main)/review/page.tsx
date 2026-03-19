"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@prismstock/ui";
import { Button } from "@prismstock/ui";
import { Input } from "@prismstock/ui";
import { Badge } from "@prismstock/ui";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@prismstock/ui";
import { useStockStore } from "@/store/stock-store";
import type { ReviewData, ReasoningNode } from "@prismstock/types";
import { generateMockReviewData } from "@/lib/mock-data";
import {
  History,
  Calendar,
  TrendingUp,
  TrendingDown,
  Minus,
  CheckCircle2,
  XCircle,
  Brain,
  Target,
  BarChart3,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

function ReviewNodeCard({ node, isLast }: { node: ReasoningNode; isLast: boolean }) {
  const [expanded, setExpanded] = useState(isLast);

  const layerColors = {
    macro: "border-blue-500/30 bg-blue-500/5",
    preprocess: "border-purple-500/30 bg-purple-500/5",
    engine: "border-yellow-500/30 bg-yellow-500/5",
    fusion: "border-emerald-500/30 bg-emerald-500/5",
    output: "border-primary/30 bg-primary/5",
  };

  const layerLabels = {
    macro: "盘前分析",
    preprocess: "盘中验证",
    engine: "关键转折",
    fusion: "尾盘确认",
    output: "复盘结论",
  };

  return (
    <div className="relative">
      {!isLast && (
        <div className="absolute left-5 top-full h-6 w-px bg-border z-10" />
      )}
      <div
        className={cn(
          "rounded-lg border p-4 transition-all",
          layerColors[node.layer],
          node.highlight && "ring-2 ring-red-500/30"
        )}
      >
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center justify-between w-full text-left"
        >
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-muted">
              <span className="text-sm font-medium">{node.step}</span>
            </div>
            <div>
              <span className="text-xs text-muted-foreground">
                {layerLabels[node.layer]}
              </span>
              <h4 className="font-medium">{node.title}</h4>
            </div>
          </div>
          {expanded ? (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          )}
        </button>

        {expanded && (
          <div className="mt-4 pl-14 space-y-3">
            <pre className="text-sm font-mono bg-muted/50 p-3 rounded-md whitespace-pre-wrap">
              {node.content}
            </pre>
            {node.highlight && node.highlightReason && (
              <div className="flex items-start gap-2 p-3 rounded-md bg-red-500/10 border border-red-500/20">
                <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-red-500">关键失误点</p>
                  <p className="text-sm text-muted-foreground">{node.highlightReason}</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ReviewPage() {
  const { currentStock } = useStockStore();
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  });
  const [reviewData, setReviewData] = useState<ReviewData | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("chain");

  useEffect(() => {
    if (!currentStock || !selectedDate) return;

    setLoading(true);
    setTimeout(() => {
      const data = generateMockReviewData(currentStock.code, selectedDate);
      setReviewData(data);
      setLoading(false);
    }, 800);
  }, [currentStock, selectedDate]);

  if (!currentStock) {
    return (
      <div className="h-full flex items-center justify-center">
        <Card className="w-96 p-8 text-center">
          <History className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">请先选择股票</h3>
          <p className="text-sm text-muted-foreground">
            在左侧搜索框中输入股票代码或名称
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">盘后复盘</h1>
          <p className="text-sm text-muted-foreground mt-1">
            复盘历史预测，分析因子贡献度与归因
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-40"
            />
          </div>
          <Button
            onClick={() => {
              setLoading(true);
              setTimeout(() => {
                const data = generateMockReviewData(currentStock.code, selectedDate);
                setReviewData(data);
                setLoading(false);
              }, 800);
            }}
            disabled={loading}
          >
            {loading ? "分析中..." : "开始复盘"}
          </Button>
        </div>
      </div>

      {/* Review Summary Cards */}
      {reviewData && (
        <div className="grid grid-cols-4 gap-4">
          <Card className={cn(
            "border-2",
            reviewData.actualSignal === "buy" && "border-emerald-500/50"
          )}>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                {reviewData.actualSignal === "buy" ? (
                  <TrendingUp className="h-5 w-5 text-emerald-500" />
                ) : reviewData.actualSignal === "sell" ? (
                  <TrendingDown className="h-5 w-5 text-red-500" />
                ) : (
                  <Minus className="h-5 w-5 text-yellow-500" />
                )}
                <span className="text-sm text-muted-foreground">实际走势</span>
              </div>
              <p className={cn(
                "text-2xl font-bold mt-2",
                reviewData.actualSignal === "buy" && "text-emerald-500",
                reviewData.actualSignal === "sell" && "text-red-500",
                reviewData.actualSignal === "watch" && "text-yellow-500"
              )}>
                {reviewData.actualSignal === "buy" ? "上涨" :
                 reviewData.actualSignal === "sell" ? "下跌" : "震荡"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Target className="h-5 w-5 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">预测胜率</span>
              </div>
              <p className="text-2xl font-bold text-emerald-500 mt-2">
                {reviewData.winRate ? `${(reviewData.winRate * 100).toFixed(0)}%` : "-"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">因子数量</span>
              </div>
              <p className="text-2xl font-bold mt-2">{reviewData.predictions.length}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">复盘日期</span>
              </div>
              <p className="text-lg font-bold font-mono mt-2">{reviewData.date}</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tabs */}
      {reviewData && (
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="chain" className="gap-2">
              <Brain className="h-4 w-4" />
              思维链复盘
            </TabsTrigger>
            <TabsTrigger value="attribution" className="gap-2">
              <BarChart3 className="h-4 w-4" />
              因子归因
            </TabsTrigger>
            <TabsTrigger value="macro" className="gap-2">
              <TrendingUp className="h-4 w-4" />
              宏观验证
            </TabsTrigger>
            <TabsTrigger value="kline" className="gap-2">
              <BarChart3 className="h-4 w-4" />
              K线数据
            </TabsTrigger>
          </TabsList>

          {/* Reasoning Chain Review */}
          <TabsContent value="chain" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">复盘思维链</CardTitle>
                <p className="text-sm text-muted-foreground">
                  按时间顺序复盘当日走势与关键判定点
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {reviewData.reasoningChain?.nodes.map((node, index) => (
                    <ReviewNodeCard
                      key={node.id}
                      node={node}
                      isLast={index === reviewData.reasoningChain!.nodes.length - 1}
                    />
                  ))}
                </div>

                <div className="mt-6 p-4 rounded-lg bg-muted/50 border">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                    <span className="font-medium">复盘总结</span>
                  </div>
                  <p className="text-sm">{reviewData.reasoningChain?.conclusion}</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Factor Attribution */}
          <TabsContent value="attribution" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">因子贡献度分析</CardTitle>
                <p className="text-sm text-muted-foreground">
                  分析各因子预测与实际走势的匹配程度
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {reviewData.factorAttribution?.map((attr, index) => (
                    <div
                      key={index}
                      className="p-4 rounded-lg border bg-card"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          {attr.actual === "correct" && (
                            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                          )}
                          {attr.actual === "partial" && (
                            <Minus className="h-5 w-5 text-yellow-500" />
                          )}
                          {attr.actual === "incorrect" && (
                            <XCircle className="h-5 w-5 text-red-500" />
                          )}
                          <span className="font-medium">{attr.factor}</span>
                        </div>
                        <Badge
                          variant={
                            attr.actual === "correct" ? "success" :
                            attr.actual === "partial" ? "secondary" : "danger"
                          }
                        >
                          {attr.actual === "correct" ? "正确" :
                           attr.actual === "partial" ? "部分正确" : "错误"}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="flex-1">
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-muted-foreground">贡献度</span>
                            <span className="font-mono">{(attr.contribution * 100).toFixed(0)}%</span>
                          </div>
                          <div className="h-2 bg-muted rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary rounded-full"
                              style={{ width: `${attr.contribution * 100}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 grid grid-cols-3 gap-4">
                  <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-center">
                    <div className="text-2xl font-bold text-emerald-500">
                      {reviewData.factorAttribution?.filter(a => a.actual === "correct").length || 0}
                    </div>
                    <p className="text-sm text-muted-foreground">正确</p>
                  </div>
                  <div className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-center">
                    <div className="text-2xl font-bold text-yellow-500">
                      {reviewData.factorAttribution?.filter(a => a.actual === "partial").length || 0}
                    </div>
                    <p className="text-sm text-muted-foreground">部分正确</p>
                  </div>
                  <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-center">
                    <div className="text-2xl font-bold text-red-500">
                      {reviewData.factorAttribution?.filter(a => a.actual === "incorrect").length || 0}
                    </div>
                    <p className="text-sm text-muted-foreground">错误</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Macro Review */}
          <TabsContent value="macro" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">宏观因子验证</CardTitle>
                <p className="text-sm text-muted-foreground">
                  对比盘前宏观预判与实际市场环境
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {reviewData.macroReview?.map((item, index) => (
                    <div
                      key={index}
                      className="p-4 rounded-lg border"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{item.factor}</span>
                        {item.correct ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                        ) : (
                          <XCircle className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">预期: </span>
                          <span>{item.expected}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">实际: </span>
                          <span className={item.correct ? "text-emerald-500" : "text-red-500"}>
                            {item.actual}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 p-4 rounded-lg bg-muted/50">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">宏观预判准确率</span>
                    <span className="text-lg font-bold">
                      {reviewData.macroReview ? (
                        `${(reviewData.macroReview.filter(m => m.correct).length / reviewData.macroReview.length * 100).toFixed(0)}%`
                      ) : "-"}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* K-line Data */}
          <TabsContent value="kline" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>当日K线数据</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2 px-3 text-muted-foreground">日期</th>
                        <th className="text-right py-2 px-3 text-muted-foreground">开盘</th>
                        <th className="text-right py-2 px-3 text-muted-foreground">最高</th>
                        <th className="text-right py-2 px-3 text-muted-foreground">最低</th>
                        <th className="text-right py-2 px-3 text-muted-foreground">收盘</th>
                        <th className="text-right py-2 px-3 text-muted-foreground">涨跌幅</th>
                        <th className="text-right py-2 px-3 text-muted-foreground">成交量</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reviewData.klines.slice(-10).reverse().map((k, index) => {
                        const prevClose = index < reviewData.klines.length - 1
                          ? reviewData.klines[reviewData.klines.length - index - 2].close
                          : k.open;
                        const changePct = ((k.close - prevClose) / prevClose) * 100;
                        return (
                          <tr key={index} className="border-b/50 hover:bg-muted/50">
                            <td className="py-2 px-3 font-mono">{k.date}</td>
                            <td className="text-right py-2 px-3 font-mono">{k.open.toFixed(2)}</td>
                            <td className="text-right py-2 px-3 font-mono text-emerald-500">{k.high.toFixed(2)}</td>
                            <td className="text-right py-2 px-3 font-mono text-red-500">{k.low.toFixed(2)}</td>
                            <td className="text-right py-2 px-3 font-mono">{k.close.toFixed(2)}</td>
                            <td className={cn("text-right py-2 px-3 font-mono", changePct >= 0 ? "text-emerald-500" : "text-red-500")}>
                              {changePct >= 0 ? "+" : ""}{changePct.toFixed(2)}%
                            </td>
                            <td className="text-right py-2 px-3 font-mono">{(k.volume / 10000).toFixed(0)}万</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}

      {/* Empty State */}
      {!reviewData && !loading && (
        <Card className="p-12 text-center">
          <History className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">选择日期开始复盘</h3>
          <p className="text-sm text-muted-foreground">
            选择要复盘的日期，系统将分析当日的预测与实际走势
          </p>
        </Card>
      )}

      {loading && (
        <Card className="p-12 text-center">
          <div className="animate-pulse">
            <Brain className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">加载中...</p>
          </div>
        </Card>
      )}
    </div>
  );
}
