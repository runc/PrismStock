export interface Stock {
  code: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  amount: number;
  high: number;
  low: number;
  open: number;
  close: number;
  market: "SH" | "SZ" | "HK" | "US";
  timestamp: string;
}

export interface WatchlistItem extends Stock {
  addedAt: number;
}

export interface KLine {
  date: string;
  time?: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  amount?: number;
}

export type KLineType = "1min" | "5min" | "15min" | "30min" | "60min" | "daily" | "weekly" | "monthly";

export type FactorCategory = "trend" | "momentum" | "volatility" | "volume" | "sentiment";
export type Signal = "bullish" | "bearish" | "neutral";

export interface Factor {
  id: string;
  name: string;
  category: FactorCategory;
  params: Record<string, number>;
  value: number;
  signal: Signal;
  description?: string;
}

export interface FactorConfig {
  id: string;
  name: string;
  category: FactorCategory;
  params: Record<string, number>;
  enabled: boolean;
}

export type PredictionSignal = "buy" | "sell" | "watch";

// ========== 新增：思维链相关类型 ==========

/** 宏观因子输入 */
export interface MacroFactor {
  id: string;
  name: string;
  value: number;
  change: number;
  description: string;
  impact: "positive" | "negative" | "neutral";
}

/** 风险系数 */
export interface RiskCoefficient {
  kRisk: number;
  level: "high" | "medium" | "low";
  description: string;
  factors: {
    usMarket: number;
    geoRisk: number;
    usInflation: number;
  };
}

/** 事件驱动分析 */
export interface EventAnalysis {
  hasEvent: boolean;
  eventType?: string;
  eventTime?: string;
  saturation: number;
  saturationLevel: "high" | "medium" | "low";
  surpriseFactor: number;
  surpriseLevel: "high" | "medium" | "low";
  sellTheNews: boolean;
  reasoning: string;
}

/** 港股双重敏感模型 */
export interface ValuationPressure {
  totalPressure: number;
  usBondImpact: number;
  fxImpact: number;
  direction: "upward" | "downward";
  description: string;
}

/** 思维链中的单个节点 */
export interface ReasoningNode {
  id: string;
  step: number;
  layer: "macro" | "preprocess" | "engine" | "fusion" | "output";
  title: string;
  content: string;
  highlight?: boolean;
  highlightReason?: string;
  data?: Record<string, number | string>;
}

/** 思维链 */
export interface ReasoningChain {
  nodes: ReasoningNode[];
  conclusion: string;
  finalSignal: PredictionSignal;
  strength: number;
}

/** 完整预测结果 */
export interface PredictionResult {
  code: string;
  name: string;
  signal: PredictionSignal;
  strength: number;
  factors: FactorResult[];
  timestamp: string;
  // 新增字段
  macroFactors?: MacroFactor[];
  riskCoefficient?: RiskCoefficient;
  eventAnalysis?: EventAnalysis;
  valuationPressure?: ValuationPressure;
  reasoningChain?: ReasoningChain;
  probabilityDistribution?: {
    bullish: number;
    neutral: number;
    bearish: number;
  };
}

export interface FactorResult {
  factorId: string;
  name: string;
  value: number;
  signal: Signal;
  weight: number;
  description: string;
}

export interface Indicator {
  name: string;
  data: {
    date: string;
    value: number | number[];
  }[];
  params: Record<string, number | number[]>;
}

export interface SearchResult {
  code: string;
  name: string;
  market: "SH" | "SZ" | "HK" | "US";
  type: string;
}

/** 复盘数据 */
export interface ReviewData {
  code: string;
  name: string;
  date: string;
  klines: KLine[];
  indicators: Indicator[];
  predictions: FactorResult[];
  actualSignal: PredictionSignal;
  winRate?: number;
  // 新增字段
  reasoningChain?: ReasoningChain;
  factorAttribution?: {
    factor: string;
    predicted: Signal;
    actual: "correct" | "incorrect" | "partial";
    contribution: number;
  }[];
  macroReview?: {
    factor: string;
    expected: string;
    actual: string;
    correct: boolean;
  }[];
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
