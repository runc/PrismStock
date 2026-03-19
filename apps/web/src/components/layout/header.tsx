"use client";

import { RefreshCw } from "lucide-react";
import { Button } from "@prismstock/ui";
import { useEffect, useState } from "react";
import { useStockStore } from "@/store/stock-store";
import toast from "react-hot-toast";

export function Header() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [refreshing, setRefreshing] = useState(false);
  const { currentStock, setCurrentStock, addToRecent } = useStockStore();

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleRefresh = async () => {
    if (!currentStock) return;
    setRefreshing(true);
    // Mock refresh - just show a toast
    setTimeout(() => {
      toast.success("行情已更新");
      setRefreshing(false);
    }, 500);
  };

  return (
    <header className="h-14 border-b bg-card flex items-center justify-between px-4">
      <div className="flex items-center gap-4">
        {currentStock && (
          <div className="flex items-center gap-3">
            <span className="font-semibold">{currentStock.name}</span>
            <span className="text-sm text-muted-foreground">{currentStock.code}</span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={handleRefresh}
          disabled={refreshing || !currentStock}
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
        </Button>

        <div className="text-sm font-mono">
          <span className="text-muted-foreground">
            {currentTime.toLocaleDateString("zh-CN", {
              year: "numeric",
              month: "2-digit",
              day: "2-digit",
              weekday: "short",
            })}
          </span>
          <span className="ml-2">
            {currentTime.toLocaleTimeString("zh-CN", {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            })}
          </span>
        </div>
      </div>
    </header>
  );
}
