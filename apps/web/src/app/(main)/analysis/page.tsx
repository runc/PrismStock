"use client";

import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@prismstock/ui";
import { Tabs, TabsList, TabsTrigger } from "@prismstock/ui";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@prismstock/ui";
import { Skeleton } from "@prismstock/ui";
import { useStockStore } from "@/store/stock-store";
import { useTheme } from "@/lib/theme-provider";
import type { KLine, KLineType, Indicator } from "@prismstock/types";
import { generateMockKLines, generateMockIndicators } from "@/lib/mock-data";
import { CandlestickChart } from "lucide-react";

export default function AnalysisPage() {
  const { currentStock } = useStockStore();
  const { colors } = useTheme();
  const chartRef = useRef<HTMLDivElement>(null);
  const [klineType, setKlineType] = useState<KLineType>("daily");
  const [indicatorType, setIndicatorType] = useState("MA");
  const [klines, setKlines] = useState<KLine[]>([]);
  const [indicators, setIndicators] = useState<Indicator[]>([]);
  const [loading, setLoading] = useState(false);
  const [chartInstance, setChartInstance] = useState<any>(null);

  // Load mock data
  useEffect(() => {
    if (!currentStock) return;

    setLoading(true);
    // Simulate API delay
    setTimeout(() => {
      const mockKlines = generateMockKLines(100);
      setKlines(mockKlines);
      setIndicators(generateMockIndicators(mockKlines));
      setLoading(false);
    }, 500);
  }, [currentStock, klineType]);

  // Initialize chart
  useEffect(() => {
    if (!chartRef.current || klines.length === 0) return;

    const chartContainer = chartRef.current;

    const initChart = async () => {
      const { createChart, ColorType } = await import("lightweight-charts");

      if (chartInstance) {
        chartInstance.remove();
        setChartInstance(null);
      }

      const chart = createChart(chartContainer, {
        layout: {
          background: { type: ColorType.Solid, color: "transparent" },
          textColor: colors.chartTextColor,
        },
        grid: {
          vertLines: { color: colors.chartGridColor },
          horzLines: { color: colors.chartGridColor },
        },
        rightPriceScale: {
          borderColor: colors.chartBorderColor,
        },
        timeScale: {
          borderColor: colors.chartBorderColor,
          timeVisible: true,
        },
      });

      // Candlestick series
      const candlestickSeries = chart.addCandlestickSeries({
        upColor: "#10b981",
        downColor: "#ef4444",
        borderUpColor: "#10b981",
        borderDownColor: "#ef4444",
        wickUpColor: "#10b981",
        wickDownColor: "#ef4444",
      });

      const formattedData = klines.map((k) => ({
        time: k.date.replace(/-/g, "") as any,
        open: k.open,
        high: k.high,
        low: k.low,
        close: k.close,
      }));

      candlestickSeries.setData(formattedData);

      // MA lines
      if (indicatorType === "MA" || indicatorType === "All") {
        const colors = ["#3b82f6", "#8b5cf6", "#f59e0b", "#ef4444"];
        const maIndicator = indicators.find((i) => i.name === "MA");

        if (maIndicator) {
          colors.forEach((color, index) => {
            const series = chart.addLineSeries({
              color,
              lineWidth: 1,
            });

            const data = klines.map((k, i) => {
              const maData = maIndicator.data[i];
              if (!maData || !Array.isArray(maData.value)) return null;
              const value = maData.value[index];
              if (value === null || value === undefined) return null;
              return {
                time: k.date.replace(/-/g, "") as any,
                value,
              };
            }).filter((d): d is { time: any; value: any } => d !== null);

            series.setData(data);
          });
        }
      }

      // Volume bars
      const volumeSeries = chart.addHistogramSeries({
        color: "#3b82f6",
        priceFormat: { type: "volume" },
        priceScaleId: "",
      });

      volumeSeries.priceScale().applyOptions({
        scaleMargins: { top: 0.8, bottom: 0 },
      });

      const volumeData = klines.map((k) => ({
        time: k.date.replace(/-/g, "") as any,
        value: k.volume,
        color: k.close >= k.open ? "rgba(16, 185, 129, 0.5)" : "rgba(239, 68, 68, 0.5)",
      }));

      volumeSeries.setData(volumeData);
      chart.timeScale().fitContent();

      const handleResize = () => {
        if (chartContainer) {
          chart.applyOptions({ width: chartContainer.clientWidth });
        }
      };

      window.addEventListener("resize", handleResize);
      setChartInstance(chart);

      return () => {
        window.removeEventListener("resize", handleResize);
      };
    };

    initChart();

    return () => {
      if (chartInstance) {
        chartInstance.remove();
      }
    };
  }, [klines, indicators, indicatorType, colors]);

  if (!currentStock) {
    return (
      <div className="h-full flex items-center justify-center">
        <Card className="w-96 p-8 text-center">
          <CandlestickChart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">请先选择股票</h3>
          <p className="text-sm text-muted-foreground">
            在左侧搜索框中输入股票代码或名称
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in h-full flex flex-col">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">K线分析</h1>
        <div className="flex items-center gap-4">
          <Select value={klineType} onValueChange={(v) => setKlineType(v as KLineType)}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1min">1分钟</SelectItem>
              <SelectItem value="5min">5分钟</SelectItem>
              <SelectItem value="15min">15分钟</SelectItem>
              <SelectItem value="60min">60分钟</SelectItem>
              <SelectItem value="daily">日线</SelectItem>
              <SelectItem value="weekly">周线</SelectItem>
              <SelectItem value="monthly">月线</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card className="flex-1 min-h-[500px]">
        <CardHeader className="border-b">
          <div className="flex items-center justify-between">
            <CardTitle>{currentStock.name} ({currentStock.code})</CardTitle>
            <Tabs value={indicatorType} onValueChange={setIndicatorType}>
              <TabsList>
                <TabsTrigger value="MA">均线</TabsTrigger>
                <TabsTrigger value="MACD">MACD</TabsTrigger>
                <TabsTrigger value="KDJ">KDJ</TabsTrigger>
                <TabsTrigger value="RSI">RSI</TabsTrigger>
                <TabsTrigger value="BOLL">布林</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-4">
              <Skeleton className="h-[400px]" />
            </div>
          ) : (
            <div ref={chartRef} className="w-full h-[500px]" />
          )}
        </CardContent>
      </Card>

      {/* Indicator Panel */}
      <div className="grid grid-cols-4 gap-4">
        {indicators.slice(0, 4).map((ind) => (
          <Card key={ind.name}>
            <CardHeader className="py-3">
              <CardTitle className="text-sm">{ind.name}</CardTitle>
            </CardHeader>
            <CardContent className="py-0 pb-3">
              <div className="space-y-1">
                {ind.data.slice(-5).reverse().map((d, i) => {
                  let value: string;
                  if (Array.isArray(d.value)) {
                    value = (d.value as number[]).map(v => v.toFixed(2)).join(" / ");
                  } else if (typeof d.value === "number") {
                    value = d.value.toFixed(2);
                  } else {
                    value = "-";
                  }
                  return (
                    <div key={i} className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{d.date}</span>
                      <span className="font-mono">{value}</span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
