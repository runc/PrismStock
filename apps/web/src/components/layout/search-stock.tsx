"use client";

import { Search } from "lucide-react";
import { Input } from "@prismstock/ui";
import { useState, useEffect, useRef } from "react";
import type { SearchResult } from "@prismstock/types";
import { useStockStore, mockSearchResults, mockStocks } from "@/store/stock-store";
import { useRouter } from "next/navigation";

export function SearchStock() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { setCurrentStock, addToRecent } = useStockStore();

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (inputRef.current && !inputRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    if (query.length < 1) {
      setResults([]);
      return;
    }

    // Mock search - filter from mock data
    const filtered = mockSearchResults.filter(
      (s) =>
        s.name.toLowerCase().includes(query.toLowerCase()) ||
        s.code.includes(query)
    );
    setResults(filtered);
    setIsOpen(true);
  }, [query]);

  const handleSelect = (result: SearchResult) => {
    setQuery("");
    setIsOpen(false);

    // Find full stock data from mock
    const stock = mockStocks.find((s) => s.code === result.code) || {
      ...result,
      price: 0,
      change: 0,
      changePercent: 0,
      volume: 0,
      amount: 0,
      high: 0,
      low: 0,
      open: 0,
      close: 0,
      timestamp: new Date().toISOString(),
    };

    setCurrentStock(stock);
    addToRecent(stock);
    router.push("/analysis");
  };

  return (
    <div className="relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          ref={inputRef}
          placeholder="搜索股票代码/名称..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query && setIsOpen(true)}
          className="pl-9"
        />
      </div>
      {isOpen && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-popover border rounded-lg shadow-lg z-50 max-h-64 overflow-auto">
          {results.map((result) => (
            <button
              key={result.code}
              onClick={() => handleSelect(result)}
              className="w-full px-4 py-2 text-left hover:bg-accent transition-colors flex items-center justify-between"
            >
              <div>
                <span className="font-medium">{result.name}</span>
                <span className="ml-2 text-sm text-muted-foreground">{result.code}</span>
              </div>
              <span className="text-xs text-muted-foreground">{result.market}</span>
            </button>
          ))}
        </div>
      )}
      {isOpen && results.length === 0 && query && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-popover border rounded-lg shadow-lg z-50 p-4 text-center text-sm text-muted-foreground">
          未找到相关股票
        </div>
      )}
    </div>
  );
}
