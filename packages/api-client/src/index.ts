import type {
  Stock,
  KLine,
  KLineType,
  SearchResult,
  PredictionResult,
  Indicator,
  ReviewData,
  FactorConfig,
  ApiResponse,
} from "@prismstock/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<ApiResponse<T>> {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
      ...options,
    });

    if (!res.ok) {
      return { success: false, error: `HTTP ${res.status}` };
    }

    const data = await res.json();
    return { success: true, data };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

export const stockApi = {
  search: async (query: string): Promise<ApiResponse<SearchResult[]>> => {
    return fetchApi<SearchResult[]>(`/stock/search?q=${encodeURIComponent(query)}`);
  },

  getStock: async (code: string): Promise<ApiResponse<Stock>> => {
    return fetchApi<Stock>(`/stock/${code}`);
  },

  getRealtime: async (code: string): Promise<ApiResponse<Stock>> => {
    return fetchApi<Stock>(`/stock/${code}/realtime`);
  },

  getKline: async (
    code: string,
    type: KLineType,
    start?: string,
    end?: string
  ): Promise<ApiResponse<KLine[]>> => {
    const params = new URLSearchParams({ type });
    if (start) params.set("start", start);
    if (end) params.set("end", end);
    return fetchApi<KLine[]>(`/stock/${code}/kline?${params}`);
  },
};

export const indicatorApi = {
  getIndicators: async (
    code: string,
    types: string[],
    params?: Record<string, Record<string, number>>
  ): Promise<ApiResponse<Indicator[]>> => {
    const body = { types, params: params || {} };
    return fetchApi<Indicator[]>(`/stock/${code}/indicator`, {
      method: "POST",
      body: JSON.stringify(body),
    });
  },
};

export const predictApi = {
  predict: async (
    code: string,
    factors: FactorConfig[],
    date?: string
  ): Promise<ApiResponse<PredictionResult>> => {
    const body = { code, factors, date };
    return fetchApi<PredictionResult>("/predict", {
      method: "POST",
      body: JSON.stringify(body),
    });
  },

  getHistory: async (code: string): Promise<ApiResponse<PredictionResult[]>> => {
    return fetchApi<PredictionResult[]>(`/predict/history/${code}`);
  },
};

export const reviewApi = {
  getReviewData: async (code: string, date: string): Promise<ApiResponse<ReviewData>> => {
    return fetchApi<ReviewData>(`/review/${code}?date=${date}`);
  },

  analyze: async (code: string, date: string): Promise<ApiResponse<ReviewData>> => {
    return fetchApi<ReviewData>(`/review/${code}/analyze?date=${date}`, {
      method: "POST",
    });
  },
};
