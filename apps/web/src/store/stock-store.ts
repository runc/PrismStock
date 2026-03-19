import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Stock, WatchlistItem } from "@prismstock/types";

interface StockState {
  currentStock: Stock | null;
  watchlist: WatchlistItem[];
  recentStocks: Stock[];
  setCurrentStock: (stock: Stock | null) => void;
  addToWatchlist: (stock: Stock) => void;
  removeFromWatchlist: (code: string) => void;
  addToRecent: (stock: Stock) => void;
}

// Mock data for demo
export const mockStocks: Stock[] = [
  {
    code: "000001",
    name: "平安银行",
    price: 12.85,
    change: 0.35,
    changePercent: 2.80,
    volume: 45678900,
    amount: 584321000,
    high: 13.02,
    low: 12.56,
    open: 12.60,
    close: 12.50,
    market: "SZ",
    timestamp: new Date().toISOString(),
  },
  {
    code: "600519",
    name: "贵州茅台",
    price: 1688.00,
    change: -25.50,
    changePercent: -1.49,
    volume: 2345678,
    amount: 3945678900,
    high: 1720.00,
    low: 1680.50,
    open: 1715.00,
    close: 1713.50,
    market: "SH",
    timestamp: new Date().toISOString(),
  },
  {
    code: "000858",
    name: "五粮液",
    price: 145.60,
    change: 3.20,
    changePercent: 2.25,
    volume: 34567890,
    amount: 498765000,
    high: 146.80,
    low: 142.30,
    open: 142.50,
    close: 142.40,
    market: "SZ",
    timestamp: new Date().toISOString(),
  },
  {
    code: "600036",
    name: "招商银行",
    price: 35.78,
    change: -0.45,
    changePercent: -1.24,
    volume: 28901234,
    amount: 1034567890,
    high: 36.50,
    low: 35.60,
    open: 36.20,
    close: 36.23,
    market: "SH",
    timestamp: new Date().toISOString(),
  },
  {
    code: "300750",
    name: "宁德时代",
    price: 198.50,
    change: 8.75,
    changePercent: 4.61,
    volume: 56789012,
    amount: 1112345678,
    high: 200.00,
    low: 189.20,
    open: 190.00,
    close: 189.75,
    market: "SZ",
    timestamp: new Date().toISOString(),
  },
];

export const mockSearchResults = [
  { code: "000001", name: "平安银行", market: "SZ" as const, type: "A股" },
  { code: "600519", name: "贵州茅台", market: "SH" as const, type: "A股" },
  { code: "000858", name: "五粮液", market: "SZ" as const, type: "A股" },
  { code: "600036", name: "招商银行", market: "SH" as const, type: "A股" },
  { code: "300750", name: "宁德时代", market: "SZ" as const, type: "A股" },
  { code: "601318", name: "中国平安", market: "SH" as const, type: "A股" },
  { code: "000333", name: "美的集团", market: "SZ" as const, type: "A股" },
  { code: "002594", name: "比亚迪", market: "SZ" as const, type: "A股" },
  { code: "600276", name: "恒瑞医药", market: "SH" as const, type: "A股" },
  { code: "000568", name: "泸州老窖", market: "SZ" as const, type: "A股" },
];

export const useStockStore = create<StockState>()(
  persist(
    (set) => ({
      currentStock: mockStocks[0],
      watchlist: [
        { ...mockStocks[0], addedAt: Date.now() },
        { ...mockStocks[1], addedAt: Date.now() },
        { ...mockStocks[2], addedAt: Date.now() },
      ],
      recentStocks: [mockStocks[0], mockStocks[1]],
      setCurrentStock: (stock) => set({ currentStock: stock }),
      addToWatchlist: (stock) =>
        set((state) => {
          if (state.watchlist.find((s) => s.code === stock.code)) {
            return state;
          }
          return {
            watchlist: [...state.watchlist, { ...stock, addedAt: Date.now() }],
          };
        }),
      removeFromWatchlist: (code) =>
        set((state) => ({
          watchlist: state.watchlist.filter((s) => s.code !== code),
        })),
      addToRecent: (stock) =>
        set((state) => {
          const filtered = state.recentStocks.filter((s) => s.code !== stock.code);
          return {
            recentStocks: [stock, ...filtered].slice(0, 10),
          };
        }),
    }),
    {
      name: "prismstock-stock-storage",
    }
  )
);
