import { create } from "zustand";
import type { Factor, FactorConfig } from "@prismstock/types";

interface FactorState {
  activeFactors: Factor[];
  factorConfigs: FactorConfig[];
  setActiveFactors: (factors: Factor[]) => void;
  updateFactorConfig: (id: string, params: Record<string, number>) => void;
  toggleFactor: (id: string) => void;
  resetToDefaults: () => void;
}

const defaultFactorConfigs: FactorConfig[] = [
  // 趋势类
  { id: "ma5", name: "MA5", category: "trend", params: { period: 5 }, enabled: true },
  { id: "ma10", name: "MA10", category: "trend", params: { period: 10 }, enabled: true },
  { id: "ma20", name: "MA20", category: "trend", params: { period: 20 }, enabled: true },
  { id: "ma60", name: "MA60", category: "trend", params: { period: 60 }, enabled: false },
  // 动量类
  { id: "rsi", name: "RSI", category: "momentum", params: { period: 14 }, enabled: true },
  { id: "kdj", name: "KDJ", category: "momentum", params: { period: 9, k: 3, d: 3 }, enabled: true },
  // 波动类
  { id: "boll", name: "BOLL", category: "volatility", params: { period: 20, std: 2 }, enabled: true },
  { id: "atr", name: "ATR", category: "volatility", params: { period: 14 }, enabled: false },
  // 量能类
  { id: "vol_ma", name: "VOL_MA", category: "volume", params: { period: 5 }, enabled: true },
  { id: "vol_ratio", name: "量比", category: "volume", params: { threshold: 2 }, enabled: false },
  // 情绪类
  { id: "change_pct", name: "涨跌幅", category: "sentiment", params: { threshold: 9 }, enabled: false },
  { id: "turnover", name: "换手率", category: "sentiment", params: { threshold: 10 }, enabled: false },
];

export const useFactorStore = create<FactorState>()((set) => ({
  activeFactors: [],
  factorConfigs: defaultFactorConfigs,
  setActiveFactors: (factors) => set({ activeFactors: factors }),
  updateFactorConfig: (id, params) =>
    set((state) => ({
      factorConfigs: state.factorConfigs.map((f) =>
        f.id === id ? { ...f, params: { ...f.params, ...params } } : f
      ),
    })),
  toggleFactor: (id) =>
    set((state) => ({
      factorConfigs: state.factorConfigs.map((f) =>
        f.id === id ? { ...f, enabled: !f.enabled } : f
      ),
    })),
  resetToDefaults: () => set({ factorConfigs: defaultFactorConfigs }),
}));
