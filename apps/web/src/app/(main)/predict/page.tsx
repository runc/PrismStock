"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@prismstock/ui";
import { Button } from "@prismstock/ui";
import { Badge } from "@prismstock/ui";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@prismstock/ui";
import { useStockStore } from "@/store/stock-store";
import type { PredictionResult, MacroFactor, ReasoningNode } from "@prismstock/types";
import { generateMockPrediction } from "@/lib/mock-data";
import {
  Target,
  Zap,
  TrendingUp,
  TrendingDown,
  Minus,
  Globe,
  LineChart,
  Clock,
  Coins,
  Brain,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

// Layer icons
const layerIcons = {
  macro: Globe,
  preprocess: Clock,
  engine: Coins,
  fusion: Brain,
  output: Target,
};

const layerColors = {
  macro: "border-blue-500/30 bg-blue-500/5",
  preprocess: "border-purple-500/30 bg-purple-500/5",
  engine: "border-yellow-500/30 bg-yellow-500/5",
  fusion: "border-emerald-500/30 bg-emerald-500/5",
  output: "border-primary/30 bg-primary/5",
};

const layerLabels = {
  macro: "数据输入层",
  preprocess: "预处理层",
  engine: "核心引擎层",
  fusion: "融合算法",
  output: "输出层",
};

function MacroFactorCard({ factor }: { factor: MacroFactor }) {
  return (
    <div className={cn(
      "p-3 rounded-lg border transition-colors",
      factor.impact === "positive" && "border-emerald-500/30 bg-emerald-500/5",
      factor.impact === "negative" && "border-red-500/30 bg-red-500/5",
      factor.impact === "neutral" && "border-muted bg-muted/50"
    )}>
      <div className="flex items-center justify-between mb-1">
        <span className="font-medium text-sm">{factor.name}</span>
        <span className={cn(
          "text-xs font-mono",
          factor.impact === "positive" && "text-emerald-500",
          factor.impact === "negative" && "text-red-500",
          factor.impact === "neutral" && "text-muted-foreground"
        )}>
          {factor.change >= 0 ? "+" : ""}{factor.change}%
        </span>
      </div>
      <p className="text-xs text-muted-foreground">{factor.description}</p>
      <div className="mt-2 flex items-center gap-2">
        <span className="text-xs text-muted-foreground">当前值:</span>
        <span className="font-mono text-sm">{factor.value}</span>
      </div>
    </div>
  );
}

function ReasoningNodeCard({ node, isLast }: { node: ReasoningNode; isLast: boolean }) {
  const [expanded, setExpanded] = useState(true);
  const Icon = layerIcons[node.layer];

  return (
    <div className="relative">
      {!isLast && (
        <div className="absolute left-5 top-full h-6 w-px bg-border z-10" />
      )}
      <div
        className={cn(
          "rounded-lg border p-4 transition-all",
          layerColors[node.layer],
          node.highlight && "ring-2 ring-yellow-500/50"
        )}
      >
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center justify-between w-full text-left"
        >
          <div className="flex items-center gap-3">
            <div className={cn(
              "p-2 rounded-lg",
              node.layer === "macro" && "bg-blue-500/20",
              node.layer === "preprocess" && "bg-purple-500/20",
              node.layer === "engine" && "bg-yellow-500/20",
              node.layer === "fusion" && "bg-emerald-500/20",
              node.layer === "output" && "bg-primary/20"
            )}>
              <Icon className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">
                  Step {node.step} · {layerLabels[node.layer]}
                </span>
                {node.highlight && (
                  <Badge variant="outline" className="text-xs border-yellow-500/50 text-yellow-500">
                    关键节点
                  </Badge>
                )}
              </div>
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
          <div className="mt-4 pl-9 space-y-3">
            <pre className="text-sm font-mono bg-muted/50 p-3 rounded-md whitespace-pre-wrap">
              {node.content}
            </pre>
            {node.highlight && node.highlightReason && (
              <div className="flex items-start gap-2 p-3 rounded-md bg-yellow-500/10 border border-yellow-500/20">
                <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-yellow-500">触发因子</p>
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

function ProbabilityChart({ distribution }: { distribution: { bullish: number; neutral: number; bearish: number } }) {
  const maxVal = Math.max(distribution.bullish, distribution.neutral, distribution.bearish);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm">上涨概率</span>
        <span className="font-mono text-emerald-500">{(distribution.bullish * 100).toFixed(0)}%</span>
      </div>
      <div className="h-3 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full bg-emerald-500 rounded-full transition-all"
          style={{ width: `${(distribution.bullish / maxVal) * 100}%` }}
        />
      </div>

      <div className="flex items-center justify-between">
        <span className="text-sm">震荡概率</span>
        <span className="font-mono text-yellow-500">{(distribution.neutral * 100).toFixed(0)}%</span>
      </div>
      <div className="h-3 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full bg-yellow-500 rounded-full transition-all"
          style={{ width: `${(distribution.neutral / maxVal) * 100}%` }}
        />
      </div>

      <div className="flex items-center justify-between">
        <span className="text-sm">下跌概率</span>
        <span className="font-mono text-red-500">{(distribution.bearish * 100).toFixed(0)}%</span>
      </div>
      <div className="h-3 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full bg-red-500 rounded-full transition-all"
          style={{ width: `${(distribution.bearish / maxVal) * 100}%` }}
        />
      </div>
    </div>
  );
}

export default function PredictPage() {
  const { currentStock } = useStockStore();
  const [predicting, setPredicting] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [activeTab, setActiveTab] = useState("macro");

  const handlePredict = async () => {
    if (!currentStock) return;

    setPredicting(true);
    setActiveTab("chain");
    setTimeout(() => {
      const mockResult = generateMockPrediction(currentStock.code);
      setResult(mockResult);
      setPredicting(false);
    }, 2000);
  };

  if (!currentStock) {
    return (
      <div className="h-full flex items-center justify-center">
        <Card className="w-96 p-8 text-center">
          <Target className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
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
          <h1 className="text-2xl font-bold">因子预测</h1>
          <p className="text-sm text-muted-foreground mt-1">
            基于多维度因子分析，展示完整推理思维链
          </p>
        </div>
        <Button onClick={handlePredict} disabled={predicting} size="lg">
          {predicting ? (
            <>
              <Zap className="h-4 w-4 mr-2 animate-pulse" />
              分析中...
            </>
          ) : (
            <>
              <Brain className="h-4 w-4 mr-2" />
              启动分析
            </>
          )}
        </Button>
      </div>

      {/* Final Signal Banner */}
      {result && (
        <Card className={cn(
          "border-2",
          result.signal === "buy" && "border-emerald-500/50 bg-emerald-500/10",
          result.signal === "sell" && "border-red-500/50 bg-red-500/10",
          result.signal === "watch" && "border-yellow-500/50 bg-yellow-500/10"
        )}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={cn(
                  "p-4 rounded-full",
                  result.signal === "buy" && "bg-emerald-500/20",
                  result.signal === "sell" && "bg-red-500/20",
                  result.signal === "watch" && "bg-yellow-500/20"
                )}>
                  {result.signal === "buy" ? (
                    <TrendingUp className="h-8 w-8 text-emerald-500" />
                  ) : result.signal === "sell" ? (
                    <TrendingDown className="h-8 w-8 text-red-500" />
                  ) : (
                    <Minus className="h-8 w-8 text-yellow-500" />
                  )}
                </div>
                <div>
                  <h3 className="text-2xl font-bold">
                    {result.signal === "buy" ? "买入信号" : result.signal === "sell" ? "卖出信号" : "观望信号"}
                  </h3>
                  <p className="text-sm opacity-80">
                    {currentStock.name} ({currentStock.code}) · 强度 {result.strength}/5
                  </p>
                </div>
              </div>
              <div className="text-right">
                <ProbabilityChart distribution={result.probabilityDistribution!} />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Analysis Tabs */}
      {result && (
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="macro" className="gap-2">
              <Globe className="h-4 w-4" />
              宏观因子
            </TabsTrigger>
            <TabsTrigger value="event" className="gap-2">
              <Clock className="h-4 w-4" />
              事件驱动
            </TabsTrigger>
            <TabsTrigger value="tech" className="gap-2">
              <LineChart className="h-4 w-4" />
              技术因子
            </TabsTrigger>
            <TabsTrigger value="chain" className="gap-2">
              <Brain className="h-4 w-4" />
              思维链
            </TabsTrigger>
            <TabsTrigger value="summary" className="gap-2">
              <Target className="h-4 w-4" />
              综合结论
            </TabsTrigger>
          </TabsList>

          {/* Macro Factors Tab */}
          <TabsContent value="macro" className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">全球风险偏好系数 K_risk</CardTitle>
                  <CardDescription>综合美股、地缘、通胀计算的全球风险指标</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4 mb-4">
                    <span className="text-4xl font-bold font-mono">
                      {result.riskCoefficient?.kRisk.toFixed(2)}
                    </span>
                    <Badge
                      variant="outline"
                      className={cn(
                        result.riskCoefficient?.level === "high" && "border-red-500 text-red-500",
                        result.riskCoefficient?.level === "medium" && "border-yellow-500 text-yellow-500",
                        result.riskCoefficient?.level === "low" && "border-emerald-500 text-emerald-500"
                      )}
                    >
                      {result.riskCoefficient?.level === "high" ? "高风险" :
                       result.riskCoefficient?.level === "medium" ? "中等" : "低风险"}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {result.riskCoefficient?.description}
                  </p>
                  <div className="mt-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">美股影响</span>
                      <span className="font-mono">{(result.riskCoefficient?.factors.usMarket || 0).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">地缘影响</span>
                      <span className="font-mono">{(result.riskCoefficient?.factors.geoRisk || 0).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">通胀影响</span>
                      <span className="font-mono">{(result.riskCoefficient?.factors.usInflation || 0).toFixed(2)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">估值压力模型</CardTitle>
                  <CardDescription>港股双重敏感因子分析</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4 mb-4">
                    <span className="text-4xl font-bold font-mono text-red-500">
                      +{(result.valuationPressure?.totalPressure || 0).toFixed(2)}
                    </span>
                    <Badge variant="outline" className="border-red-500/50 text-red-500">
                      估值承压
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {result.valuationPressure?.description}
                  </p>
                  <div className="mt-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">美债收益率影响</span>
                      <span className="font-mono text-red-500">
                        +{(result.valuationPressure?.usBondImpact || 0).toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">汇率影响</span>
                      <span className="font-mono text-red-500">
                        +{(result.valuationPressure?.fxImpact || 0).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div>
              <h3 className="text-lg font-medium mb-4">宏观因子详情</h3>
              <div className="grid grid-cols-3 gap-4">
                {result.macroFactors?.map((factor) => (
                  <MacroFactorCard key={factor.id} factor={factor} />
                ))}
              </div>
            </div>
          </TabsContent>

          {/* Event Analysis Tab */}
          <TabsContent value="event" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">事件驱动时间窗引擎</CardTitle>
                <CardDescription>分析关键事件对股价的预期兑现程度</CardDescription>
              </CardHeader>
              <CardContent>
                {result.eventAnalysis?.hasEvent ? (
                  <div className="space-y-6">
                    <div className="flex items-center gap-4 p-4 rounded-lg bg-purple-500/10 border border-purple-500/20">
                      <Clock className="h-8 w-8 text-purple-500" />
                      <div>
                        <p className="font-medium">{result.eventAnalysis.eventType}</p>
                        <p className="text-sm text-muted-foreground">
                          事件时间: {result.eventAnalysis.eventTime}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 rounded-lg border">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm text-muted-foreground">预期饱和度</span>
                          <Badge
                            variant="outline"
                            className={cn(
                              result.eventAnalysis.saturationLevel === "high" && "border-red-500 text-red-500",
                              result.eventAnalysis.saturationLevel === "medium" && "border-yellow-500 text-yellow-500",
                              result.eventAnalysis.saturationLevel === "low" && "border-emerald-500 text-emerald-500"
                            )}
                          >
                            {result.eventAnalysis.saturationLevel === "high" ? "高" :
                             result.eventAnalysis.saturationLevel === "medium" ? "中" : "低"}
                          </Badge>
                        </div>
                        <div className="text-3xl font-bold font-mono">
                          {(result.eventAnalysis.saturation * 100).toFixed(0)}%
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                          股价已反映预期程度
                        </p>
                      </div>

                      <div className="p-4 rounded-lg border">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm text-muted-foreground">惊喜因子</span>
                          <Badge
                            variant="outline"
                            className={cn(
                              result.eventAnalysis.surpriseLevel === "high" && "border-emerald-500 text-emerald-500",
                              result.eventAnalysis.surpriseLevel === "medium" && "border-yellow-500 text-yellow-500",
                              result.eventAnalysis.surpriseLevel === "low" && "border-red-500 text-red-500"
                            )}
                          >
                            {result.eventAnalysis.surpriseLevel === "high" ? "高惊喜" :
                             result.eventAnalysis.surpriseLevel === "medium" ? "中惊喜" : "低惊喜"}
                          </Badge>
                        </div>
                        <div className="text-3xl font-bold font-mono">
                          {(result.eventAnalysis.surpriseFactor * 100).toFixed(0)}%
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                          实际 vs 预期差值
                        </p>
                      </div>
                    </div>

                    {result.eventAnalysis.sellTheNews && (
                      <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
                        <div className="flex items-center gap-2 mb-2">
                          <XCircle className="h-5 w-5 text-red-500" />
                          <span className="font-medium text-red-500">Sell-the-News 信号</span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {result.eventAnalysis.reasoning}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    今日无重大事件
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Technical Factors Tab */}
          <TabsContent value="tech" className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              {result.factors.map((factor, index) => (
                <Card key={index}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {factor.signal === "bullish" ? (
                          <TrendingUp className="h-5 w-5 text-emerald-500" />
                        ) : factor.signal === "bearish" ? (
                          <TrendingDown className="h-5 w-5 text-red-500" />
                        ) : (
                          <Minus className="h-5 w-5 text-muted-foreground" />
                        )}
                        <span className="font-medium">{factor.name}</span>
                      </div>
                      <Badge
                        variant={factor.signal === "bullish" ? "success" : factor.signal === "bearish" ? "danger" : "secondary"}
                      >
                        {factor.signal === "bullish" ? "看涨" : factor.signal === "bearish" ? "看跌" : "中性"}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">{factor.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">当前值</span>
                      <span className="font-mono font-medium">{factor.value.toFixed(2)}</span>
                    </div>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-sm text-muted-foreground">权重</span>
                      <span className="font-mono">{(factor.weight * 100).toFixed(0)}%</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Reasoning Chain Tab */}
          <TabsContent value="chain" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">推理思维链</CardTitle>
                <CardDescription>
                  完整展示从数据输入到输出结论的推理过程，高亮显示关键判定节点
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {result.reasoningChain?.nodes.map((node, index) => (
                    <ReasoningNodeCard
                      key={node.id}
                      node={node}
                      isLast={index === result.reasoningChain!.nodes.length - 1}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Summary Tab */}
          <TabsContent value="summary" className="space-y-6">
            <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
              <CardHeader>
                <CardTitle className="text-lg">综合结论</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="p-4 rounded-lg bg-background/80">
                  <p className="text-lg leading-relaxed">
                    {result.reasoningChain?.conclusion}
                  </p>
                </div>
                <div className="mt-4 flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    {result.signal === "buy" ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                    ) : result.signal === "sell" ? (
                      <XCircle className="h-5 w-5 text-red-500" />
                    ) : (
                      <AlertTriangle className="h-5 w-5 text-yellow-500" />
                    )}
                    <span className="font-medium">
                      最终信号: {
                        result.signal === "buy" ? "买入" :
                        result.signal === "sell" ? "卖出" : "观望"
                      }
                    </span>
                  </div>
                  <div className="text-muted-foreground">|</div>
                  <span>信号强度: {result.strength}/5</span>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-3xl font-bold text-emerald-500 mb-2">
                    {(result.probabilityDistribution?.bullish || 0) * 100}%
                  </div>
                  <p className="text-sm text-muted-foreground">上涨概率</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-3xl font-bold text-yellow-500 mb-2">
                    {(result.probabilityDistribution?.neutral || 0) * 100}%
                  </div>
                  <p className="text-sm text-muted-foreground">震荡概率</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-3xl font-bold text-red-500 mb-2">
                    {(result.probabilityDistribution?.bearish || 0) * 100}%
                  </div>
                  <p className="text-sm text-muted-foreground">下跌概率</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      )}

      {/* Empty State */}
      {!result && !predicting && (
        <Card className="p-12 text-center">
          <Brain className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">点击"启动分析"开始预测</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            系统将综合宏观因子、事件驱动、技术指标等多维度因素，
            通过可解释的思维链展示完整的推理过程。
          </p>
        </Card>
      )}
    </div>
  );
}
