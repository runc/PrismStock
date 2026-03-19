import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(num: number, decimals = 2): string {
  return num.toFixed(decimals);
}

export function formatPercent(num: number): string {
  const sign = num >= 0 ? "+" : "";
  return `${sign}${num.toFixed(2)}%`;
}

export function formatAmount(num: number): string {
  if (num >= 1e8) {
    return `${(num / 1e8).toFixed(2)}亿`;
  }
  if (num >= 1e4) {
    return `${(num / 1e4).toFixed(2)}万`;
  }
  return num.toFixed(2);
}

export function getChangeColor(change: number): string {
  if (change > 0) return "text-emerald-500";
  if (change < 0) return "text-red-500";
  return "text-muted-foreground";
}

export function getChangeBg(change: number): string {
  if (change > 0) return "bg-emerald-500/10";
  if (change < 0) return "bg-red-500/10";
  return "bg-muted";
}
