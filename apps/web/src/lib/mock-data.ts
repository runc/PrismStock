import type {
  KLine,
  Indicator,
  PredictionResult,
  FactorResult,
  ReviewData,
  MacroFactor,
  RiskCoefficient,
  EventAnalysis,
  ValuationPressure,
  ReasoningChain,
  ReasoningNode,
  Signal,
} from "@prismstock/types";

// Generate mock K-line data for the past 100 days
export function generateMockKLines(days: number = 100): KLine[] {
  const klines: KLine[] = [];
  let basePrice = 12.50;
  const now = new Date();

  for (let i = days; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);

    // Skip weekends
    if (date.getDay() === 0 || date.getDay() === 6) continue;

    const change = (Math.random() - 0.48) * 0.5;
    const open = basePrice;
    const close = basePrice * (1 + change);
    const high = Math.max(open, close) * (1 + Math.random() * 0.02);
    const low = Math.min(open, close) * (1 - Math.random() * 0.02);
    const volume = Math.floor(Math.random() * 50000000) + 10000000;

    klines.push({
      date: date.toISOString().split("T")[0],
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: Number(close.toFixed(2)),
      volume,
      amount: volume * close,
    });

    basePrice = close;
  }

  return klines;
}

// Generate mock indicators
export function generateMockIndicators(klines: KLine[]): Indicator[] {
  const closes = klines.map((k) => k.close);
  const volumes = klines.map((k) => k.volume);

  // MA indicator
  const ma5 = calculateMA(closes, 5);
  const ma10 = calculateMA(closes, 10);
  const ma20 = calculateMA(closes, 20);
  const ma60 = calculateMA(closes, 60);

  const maData = klines.map((k, i) => ({
    date: k.date,
    value: [ma5[i] || 0, ma10[i] || 0, ma20[i] || 0, ma60[i] || 0] as [number, number, number, number],
  }));

  // RSI
  const rsi = calculateRSI(closes, 14);
  const rsiData = rsi.map((v, i) => ({
    date: klines[i + 14]?.date || klines[0].date,
    value: v,
  }));

  // KDJ
  const kdj = calculateKDJ(klines, 9);
  const kdjData = kdj.map((v, i) => ({
    date: klines[i + 9]?.date || klines[0].date,
    value: v,
  }));

  // BOLL
  const boll = calculateBOLL(closes, 20, 2);
  const bollData = boll.map((v, i) => ({
    date: klines[i + 20]?.date || klines[0].date,
    value: v,
  }));

  return [
    { name: "MA", data: maData.slice(-30), params: { periods: [5, 10, 20, 60] } },
    { name: "RSI", data: rsiData.slice(-30), params: { period: 14 } },
    { name: "KDJ", data: kdjData.slice(-30), params: { period: 9, k: 3, d: 3 } },
    { name: "BOLL", data: bollData.slice(-30), params: { period: 20, std: 2 } },
  ];
}

function calculateMA(data: number[], period: number): number[] {
  const result: number[] = [];
  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      result.push(NaN);
    } else {
      const sum = data.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0);
      result.push(sum / period);
    }
  }
  return result;
}

function calculateRSI(data: number[], period: number): number[] {
  const result: number[] = [];
  const gains: number[] = [];
  const losses: number[] = [];

  for (let i = 1; i < data.length; i++) {
    const change = data[i] - data[i - 1];
    gains.push(change > 0 ? change : 0);
    losses.push(change < 0 ? -change : 0);
  }

  for (let i = period - 1; i < gains.length; i++) {
    if (i === period - 1) {
      const avgGain = gains.slice(0, period).reduce((a, b) => a + b, 0) / period;
      const avgLoss = losses.slice(0, period).reduce((a, b) => a + b, 0) / period;
      if (avgLoss === 0) {
        result.push(100);
      } else {
        const rs = avgGain / avgLoss;
        result.push(100 - 100 / (1 + rs));
      }
    } else {
      const prevAvgGain = result[result.length - 1] * (period - 1) / 100;
      const prevAvgLoss = (100 - result[result.length - 1]) * (period - 1) / 100;
      const avgGain = (prevAvgGain * (period - 1) + gains[i]) / period;
      const avgLoss = (prevAvgLoss * (period - 1) + losses[i]) / period;
      if (avgLoss === 0) {
        result.push(100);
      } else {
        const rs = avgGain / avgLoss;
        result.push(100 - 100 / (1 + rs));
      }
    }
  }

  return result;
}

function calculateKDJ(klines: KLine[], period: number): [number, number, number][] {
  const result: [number, number, number][] = [];

  for (let i = period - 1; i < klines.length; i++) {
    const highs = klines.slice(i - period + 1, i + 1).map((k) => k.high);
    const lows = klines.slice(i - period + 1, i + 1).map((k) => k.low);
    const rsv = ((klines[i].close - Math.min(...lows)) / (Math.max(...highs) - Math.min(...lows))) * 100;

    let k = 50;
    let d = 50;

    if (result.length > 0) {
      k = result[result.length - 1][0] * 2 / 3 + rsv / 3;
      d = result[result.length - 1][1] * 2 / 3 + k / 3;
    }

    const j = k * 3 - d * 2;
    result.push([k, d, j]);
  }

  return result;
}

function calculateBOLL(data: number[], period: number, stdDev: number): [number, number, number][] {
  const result: [number, number, number][] = [];

  for (let i = period - 1; i < data.length; i++) {
    const slice = data.slice(i - period + 1, i + 1);
    const mean = slice.reduce((a, b) => a + b, 0) / period;
    const std = Math.sqrt(slice.map((x) => Math.pow(x - mean, 2)).reduce((a, b) => a + b, 0) / period);

    result.push([mean + stdDev * std, mean, mean - stdDev * std]);
  }

  return result;
}

// Mock prediction result with full reasoning chain
export function generateMockPrediction(stockCode: string): PredictionResult {
  const stockName = stockCode === "000001" ? "平安银行" : stockCode === "600519" ? "贵州茅台" : "五粮液";

  // Macro factors
  const macroFactors: MacroFactor[] = [
    { id: "nasdaq", name: "纳斯达克指数", value: 15234.5, change: 1.23, description: "美股科技股普涨，风险偏好回升", impact: "positive" },
    { id: "vix", name: "VIX波动率", value: 14.5, change: -8.2, description: "恐慌指数下降，市场情绪稳定", impact: "positive" },
    { id: "us10y", name: "美债10年收益率", value: 4.32, change: 0.05, description: "美债收益率小幅上行，流动性收紧预期", impact: "negative" },
    { id: "fx_cnh", name: "离岸人民币", value: 7.245, change: -0.15, description: "人民币贬值预期，套利压力增大", impact: "negative" },
    { id: "geo_risk", name: "地缘政治风险", value: 35, change: 5, description: "中东局势缓和，风险溢价收窄", impact: "positive" },
  ];

  // Risk coefficient
  const riskCoefficient: RiskCoefficient = {
    kRisk: 0.65,
    level: "medium",
    description: "全球风险偏好处于中性偏正区间",
    factors: {
      usMarket: 0.72,
      geoRisk: 0.55,
      usInflation: 0.58,
    },
  };

  // Event analysis
  const eventAnalysis: EventAnalysis = {
    hasEvent: true,
    eventType: "财报发布",
    eventTime: "09:30",
    saturation: 0.75,
    saturationLevel: "high",
    surpriseFactor: 0.15,
    surpriseLevel: "low",
    sellTheNews: true,
    reasoning: "财报前累计涨幅达12%，预期已充分反映；实际业绩符合预期但无惊喜，在高饱和度下易出现'买预期卖事实'行情",
  };

  // Valuation pressure
  const valuationPressure: ValuationPressure = {
    totalPressure: 0.42,
    usBondImpact: 0.28,
    fxImpact: 0.14,
    direction: "upward",
    description: "估值分母承压，美债收益率和汇率共同施压",
  };

  // Reasoning chain
  const reasoningChain: ReasoningChain = {
    nodes: [
      {
        id: "macro-1",
        step: 1,
        layer: "macro",
        title: "数据输入层",
        content: "收集宏观因子：美股上涨(+0.72)、VIX下降(+0.55)、美债收益率(+0.28)、人民币贬值(-0.14)",
        highlight: true,
        highlightReason: "美股回暖提供正向外部环境",
      },
      {
        id: "macro-2",
        step: 2,
        layer: "macro",
        title: "风险系数计算",
        content: `K_risk = 0.35×Norm(美股) + 0.35×Inv(地缘) + 0.30×Inv(通胀)
= 0.35×0.72 + 0.35×0.55 + 0.30×0.58
= 0.63 → 中等偏正`,
      },
      {
        id: "preprocess-1",
        step: 3,
        layer: "preprocess",
        title: "事件时间窗分析",
        content: `预期饱和度: ${(eventAnalysis.saturation * 100).toFixed(0)}% (高)
惊喜因子: ${(eventAnalysis.surpriseFactor * 100).toFixed(0)}% (低)
财报前累计涨幅12%，市场预期充分`,
        highlight: true,
        highlightReason: "高饱和度 + 低惊喜 = Sell-the-News 信号",
      },
      {
        id: "engine-1",
        step: 4,
        layer: "engine",
        title: "港股双重敏感模型",
        content: `估值压力 = α×Δ美债(0.28) + β×Δ汇率(0.14)
= 0.6×0.28 + 0.4×0.14 = 0.22
→ 分母效应偏负，压制估值扩张`,
      },
      {
        id: "fusion-1",
        step: 5,
        layer: "fusion",
        title: "加权融合判定",
        content: `技术因子权重: 0.40 → +0.28 (偏多)
宏观因子权重: 0.35 → -0.08 (偏空)
事件因子权重: 0.25 → -0.18 (明显偏空)
综合得分: 0.28 - 0.08 - 0.18 = 0.02 (中性偏弱)`,
        highlight: true,
        highlightReason: "事件驱动因子权重最大，但给出负面信号",
      },
      {
        id: "output-1",
        step: 6,
        layer: "output",
        title: "输出结论",
        content: `最终信号: WATCH (观望)
信号强度: 2/5
概率分布: 涨35% | 平40% | 跌25%
核心逻辑: "财报高饱和 + 估值压力 → 短期宜观望"`,
      },
    ],
    conclusion: "高预期饱和度下，事件驱动转向负面，技术面支撑有限，建议观望",
    finalSignal: "watch",
    strength: 2,
  };

  const bullishFactors: FactorResult[] = [
    { factorId: "ma5", name: "MA5", value: 102.5, signal: "bullish", weight: 0.15, description: "价格站在5日均线上方，均线多头排列" },
    { factorId: "ma10", name: "MA10", value: 101.2, signal: "bullish", weight: 0.15, description: "价格站在10日均线上方，短期趋势向上" },
    { factorId: "rsi", name: "RSI", value: 58.5, signal: "neutral", weight: 0.20, description: "RSI处于正常区间，未出现超买超卖" },
    { factorId: "kdj", name: "KDJ", value: 72.3, signal: "bullish", weight: 0.15, description: "KDJ金叉向上，短期动能较强" },
    { factorId: "boll", name: "BOLL", value: 65.0, signal: "bullish", weight: 0.15, description: "价格位于布林带中轨上方，强势特征" },
    { factorId: "vol_ma", name: "VOL_MA", value: 1.35, signal: "bullish", weight: 0.20, description: "成交量放大，较5日均量增长35%" },
  ];

  return {
    code: stockCode,
    name: stockName,
    signal: "watch",
    strength: 2,
    factors: bullishFactors,
    timestamp: new Date().toISOString(),
    macroFactors,
    riskCoefficient,
    eventAnalysis,
    valuationPressure,
    reasoningChain,
    probabilityDistribution: {
      bullish: 0.35,
      neutral: 0.40,
      bearish: 0.25,
    },
  };
}

// Mock review data with attribution analysis
export function generateMockReviewData(code: string, date: string): ReviewData {
  const klines = generateMockKLines(30);
  const indicators = generateMockIndicators(klines);

  const stockName = code === "000001" ? "平安银行" : code === "600519" ? "贵州茅台" : "五粮液";

  const predictions: FactorResult[] = [
    { factorId: "ma5", name: "MA5", value: 101.5, signal: "bullish", weight: 0.15, description: "5日均线支撑有效" },
    { factorId: "ma10", name: "MA10", value: 100.8, signal: "bullish", weight: 0.15, description: "10日均线向上发散" },
    { factorId: "rsi", name: "RSI", value: 55.2, signal: "neutral", weight: 0.20, description: "RSI处于正常区间" },
    { factorId: "kdj", name: "KDJ", value: 68.5, signal: "bullish", weight: 0.15, description: "KDJ金叉信号" },
    { factorId: "boll", name: "BOLL", value: 52.3, signal: "neutral", weight: 0.15, description: "价格位于布林带中轨" },
    { factorId: "vol", name: "VOL", value: 1.2, signal: "bullish", weight: 0.20, description: "成交量略高于均量" },
  ];

  const firstClose = klines[0]?.close || 0;
  const lastClose = klines[klines.length - 1]?.close || 0;
  const actualChange = ((lastClose - firstClose) / firstClose) * 100;

  const reasoningChain: ReasoningChain = {
    nodes: [
      {
        id: "review-1",
        step: 1,
        layer: "macro",
        title: "盘前预期",
        content: "技术面偏多（MA多头、KDJ金叉），但宏观面存在不确定性",
      },
      {
        id: "review-2",
        step: 2,
        layer: "preprocess",
        title: "盘中验证",
        content: "开盘后成交量放大，价格快速拉升但未能突破前日高点",
      },
      {
        id: "review-3",
        step: 3,
        layer: "engine",
        title: "关键转折",
        content: "13:30 附近出现大单砸盘，KDJ形成死叉，触发止损信号",
        highlight: true,
        highlightReason: "成交量异常放大，主力资金出逃迹象",
      },
      {
        id: "review-4",
        step: 4,
        layer: "fusion",
        title: "尾盘确认",
        content: "14:00 后价格维持在均线下方弱势震荡，收盘跌破5日线",
      },
      {
        id: "review-5",
        step: 5,
        layer: "output",
        title: "复盘结论",
        content: `预测信号: WATCH → 实际走势: ${actualChange >= 0 ? "震荡偏弱" : "下跌"}
预测偏差: 信号方向正确但幅度判断不足
主要失误: 低估了主力资金砸盘力度`,
      },
    ],
    conclusion: `当日走势符合"买预期卖事实"特征，盘前预判的方向（观望偏弱）基本正确`,
    finalSignal: actualChange > 0.5 ? "buy" : actualChange < -0.5 ? "sell" : "watch",
    strength: 3,
  };

  const factorAttribution: { factor: string; predicted: Signal; actual: "correct" | "incorrect" | "partial"; contribution: number }[] = [
    { factor: "MA5/MA10", predicted: "bullish", actual: "correct", contribution: 0.15 },
    { factor: "RSI", predicted: "neutral", actual: "correct", contribution: 0.10 },
    { factor: "KDJ", predicted: "bullish", actual: "partial", contribution: 0.15 },
    { factor: "成交量", predicted: "bullish", actual: "incorrect", contribution: 0.20 },
    { factor: "布林带", predicted: "neutral", actual: "correct", contribution: 0.15 },
  ];

  const macroReview = [
    { factor: "美股走势", expected: "小幅上涨", actual: "纳斯达克+1.2%", correct: true },
    { factor: "汇率", expected: "区间震荡", actual: "离岸人民币贬0.1%", correct: true },
    { factor: "资金面", expected: "北向净流入", actual: "北向净流出2亿", correct: false },
  ];

  return {
    code,
    name: stockName,
    date,
    klines,
    indicators,
    predictions,
    actualSignal: actualChange > 1 ? "buy" : actualChange < -1 ? "sell" : "watch",
    winRate: 0.68,
    reasoningChain,
    factorAttribution,
    macroReview,
  };
}
