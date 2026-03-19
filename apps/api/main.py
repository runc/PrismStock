"""
PrismStock Backend API
FastAPI backend for stock prediction and analysis
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import akshare as ak
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from typing import Optional, List, Dict, Any
from pydantic import BaseModel

# Pydantic Models
class Stock(BaseModel):
    code: str
    name: str
    price: float
    change: float
    changePercent: float
    volume: float
    amount: float
    high: float
    low: float
    open: float
    close: float
    market: str
    timestamp: str

class KLine(BaseModel):
    date: str
    time: Optional[str] = None
    open: float
    high: float
    low: float
    close: float
    volume: float
    amount: Optional[float] = None

class SearchResult(BaseModel):
    code: str
    name: str
    market: str
    type: str

class FactorConfig(BaseModel):
    id: str
    name: str
    category: str
    params: Dict[str, Any]
    enabled: bool

class FactorResult(BaseModel):
    factorId: str
    name: str
    value: float
    signal: str
    weight: float
    description: str

class PredictionRequest(BaseModel):
    code: str
    factors: List[FactorConfig]
    date: Optional[str] = None

class PredictionResult(BaseModel):
    code: str
    name: str
    signal: str
    strength: int
    factors: List[FactorResult]
    timestamp: str

class Indicator(BaseModel):
    name: str
    data: List[Dict[str, Any]]
    params: Dict[str, Any]

class ReviewData(BaseModel):
    code: str
    name: str
    date: str
    klines: List[KLine]
    indicators: List[Indicator]
    predictions: List[FactorResult]
    actualSignal: str
    winRate: Optional[float] = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("PrismStock API starting...")
    yield
    print("PrismStock API shutting down...")

app = FastAPI(
    title="PrismStock API",
    description="个股走势预测与复盘工具 API",
    version="0.1.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Stock name cache
STOCK_NAMES: Dict[str, str] = {}

def get_market(code: str) -> str:
    """Determine market from stock code"""
    if code.startswith("6") or code.startswith("9"):
        return "SH"
    elif code.startswith("0") or code.startswith("1") or code.startswith("2"):
        return "SZ"
    elif code.startswith("4") or code.startswith("8"):
        return "BJ"
    elif code.startswith("HK"):
        return "HK"
    elif code.startswith("US"):
        return "US"
    return "SZ"

def normalize_code(code: str) -> str:
    """Normalize stock code to akshare format"""
    code = code.upper().strip()
    if code.endswith(".SH") or code.endswith(".SZ"):
        return code[:-3]
    return code

@app.get("/api")
async def root():
    return {"message": "PrismStock API", "version": "0.1.0"}

@app.get("/api/stock/search")
async def search_stock(q: str) -> List[SearchResult]:
    """Search stocks by code or name"""
    try:
        df = ak.stock_info_a_code_name()
        mask = df['code'].str.contains(q, na=False) | df['name'].str.contains(q, na=False)
        results = df[mask].head(20)
        return [
            SearchResult(
                code=row['code'],
                name=row['name'],
                market=get_market(row['code']),
                type="A股"
            )
            for _, row in results.iterrows()
        ]
    except Exception as e:
        print(f"Search error: {e}")
        return []

@app.get("/api/stock/{code}")
async def get_stock(code: str) -> Stock:
    """Get stock basic info"""
    try:
        code = normalize_code(code)
        market = get_market(code)

        if market == "SH":
            symbol = f"sh{code}"
        else:
            symbol = f"sz{code}"

        df = ak.stock_zh_a_spot_em()
        row = df[df['代码'] == code]

        if row.empty:
            raise HTTPException(status_code=404, detail="Stock not found")

        r = row.iloc[0]
        price = float(r['最新价'])
        close = float(r['昨收'])
        change = price - close
        change_percent = (change / close) * 100 if close != 0 else 0

        return Stock(
            code=code,
            name=r['名称'],
            price=price,
            change=change,
            changePercent=change_percent,
            volume=float(r['成交量']),
            amount=float(r['成交额']),
            high=float(r['最高']),
            low=float(r['最低']),
            open=float(r['今开']),
            close=close,
            market=market,
            timestamp=datetime.now().isoformat()
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/stock/{code}/realtime")
async def get_realtime(code: str) -> Stock:
    """Get realtime stock quote"""
    return await get_stock(code)

@app.get("/api/stock/{code}/kline")
async def get_kline(
    code: str,
    type: str = "daily",
    start: Optional[str] = None,
    end: Optional[str] = None
) -> List[KLine]:
    """Get K-line data"""
    try:
        code = normalize_code(code)
        market = get_market(code)

        period_map = {
            "1min": "1", "5min": "5", "15min": "15",
            "30min": "30", "60min": "60", "daily": "101",
            "weekly": "102", "monthly": "103"
        }

        if type in ["1min", "5min", "15min", "30min", "60min"]:
            if market == "SH":
                symbol = f"sh{code}"
            else:
                symbol = f"sz{code}"

            df = ak.stock_zh_a_hist_min_em(
                symbol=symbol,
                period=period_map[type],
                start_date=start or (datetime.now() - timedelta(days=5)).strftime("%Y-%m-%d"),
                end_date=end or datetime.now().strftime("%Y-%m-%d"),
                adjust=""
            )
        else:
            df = ak.stock_zh_a_hist(
                symbol=code,
                period=period_map[type],
                start_date=start or (datetime.now() - timedelta(days=365)).strftime("%Y%m%d"),
                end_date=end or datetime.now().strftime("%Y%m%d"),
                adjust="qfq"
            )

        df = df.tail(100)

        return [
            KLine(
                date=str(row['日期']),
                open=float(row['开盘']),
                high=float(row['最高']),
                low=float(row['最低']),
                close=float(row['收盘']),
                volume=float(row['成交量']),
                amount=float(row.get('成交额', 0))
            )
            for _, row in df.iterrows()
        ]
    except Exception as e:
        print(f"K-line error: {e}")
        return []

@app.post("/api/stock/{code}/indicator")
async def get_indicators(
    code: str,
    types: List[str],
    params: Dict[str, Dict[str, Any]] = {}
) -> List[Indicator]:
    """Calculate technical indicators"""
    try:
        klines = await get_kline(code, "daily")

        if not klines:
            return []

        closes = np.array([k.close for k in klines])
        volumes = np.array([k.volume for k in klines])
        highs = np.array([k.high for k in klines])
        lows = np.array([k.low for k in klines])

        indicators = []

        for ind_type in types:
            if ind_type == "MA":
                ma5 = pd.Series(closes).rolling(5).mean().dropna()
                ma10 = pd.Series(closes).rolling(10).mean().dropna()
                ma20 = pd.Series(closes).rolling(20).mean().dropna()
                ma60 = pd.Series(closes).rolling(60).mean().dropna()

                data = []
                for i in range(len(ma20)):
                    data.append({
                        "date": klines[-(len(ma20)-i)]['date'],
                        "ma5": ma5.iloc[-(len(ma20)-i)] if i < len(ma5) else None,
                        "ma10": ma10.iloc[-(len(ma20)-i)] if i < len(ma10) else None,
                        "ma20": ma20.iloc[-(len(ma20)-i)],
                        "ma60": ma60.iloc[-(len(ma20)-i)] if i < len(ma60) else None,
                    })

                indicators.append(Indicator(
                    name="MA",
                    data=data,
                    params={"periods": [5, 10, 20, 60]}
                ))

            elif ind_type == "RSI":
                period = params.get("RSI", {}).get("period", 14)
                delta = pd.Series(closes).diff()
                gain = delta.where(delta > 0, 0).rolling(period).mean()
                loss = (-delta.where(delta < 0, 0)).rolling(period).mean()
                rs = gain / loss.replace(0, np.nan)
                rsi = 100 - (100 / (1 + rs))

                indicators.append(Indicator(
                    name="RSI",
                    data=[{"date": klines[i+period]['date'], "value": float(rsi.iloc[i])}
                         for i in range(len(rsi.dropna()))],
                    params={"period": period}
                ))

            elif ind_type == "KDJ":
                period = params.get("KDJ", {}).get("period", 9)
                k_val = np.zeros(len(closes))
                d_val = np.zeros(len(closes))
                k_val[period-1] = 50
                d_val[period-1] = 50

                for i in range(period, len(closes)):
                    rsv = (closes[i] - lows[i-period+1:i+1].min()) / \
                          (highs[i-period+1:i+1].max() - lows[i-period+1:i+1].min()) * 100
                    k_val[i] = k_val[i-1] * 2/3 + rsv / 3
                    d_val[i] = d_val[i-1] * 2/3 + k_val[i] / 3

                indicators.append(Indicator(
                    name="KDJ",
                    data=[{"date": klines[i]['date'], "value": [float(k_val[i]), float(d_val[i]), float(k_val[i]*3-2*d_val[i])]}
                         for i in range(period-1, len(klines))],
                    params={"period": period}
                ))

            elif ind_type == "MACD":
                ema12 = pd.Series(closes).ewm(span=12, adjust=False).mean()
                ema26 = pd.Series(closes).ewm(span=26, adjust=False).mean()
                dif = ema12 - ema26
                dea = dif.ewm(span=9, adjust=False).mean()
                macd = (dif - dea) * 2

                indicators.append(Indicator(
                    name="MACD",
                    data=[{"date": klines[i]['date'], "value": [float(dif.iloc[i]), float(dea.iloc[i]), float(macd.iloc[i])]}
                         for i in range(26, len(klines))],
                    params={"fast": 12, "slow": 26, "signal": 9}
                ))

            elif ind_type == "BOLL":
                period = params.get("BOLL", {}).get("period", 20)
                std = params.get("BOLL", {}).get("std", 2)
                mid = pd.Series(closes).rolling(period).mean()
                std_dev = pd.Series(closes).rolling(period).std()
                upper = mid + std_dev * std
                lower = mid - std_dev * std

                indicators.append(Indicator(
                    name="BOLL",
                    data=[{"date": klines[i]['date'], "value": [float(upper.iloc[i]), float(mid.iloc[i]), float(lower.iloc[i])]}
                         for i in range(period-1, len(klines))],
                    params={"period": period, "std": std}
                ))

        return indicators

    except Exception as e:
        print(f"Indicator error: {e}")
        return []

@app.post("/api/predict")
async def predict(request: PredictionRequest) -> PredictionResult:
    """Generate prediction based on factors"""
    try:
        code = normalize_code(request.code)

        # Get current stock data
        stock = await get_stock(code)
        klines = await get_kline(code, "daily")
        indicators = await get_indicators(request.code, ["MA", "RSI", "KDJ", "BOLL"])

        if not klines:
            raise HTTPException(status_code=500, detail="No data available")

        closes = np.array([k.close for k in klines])
        latest_close = closes[-1]

        # Calculate factor results
        factor_results = []
        bullish_count = 0
        bearish_count = 0

        for config in request.factors:
            if not config.enabled:
                continue

            value = 0.0
            signal = "neutral"
            description = ""
            weight = 1.0

            if config.id.startswith("ma"):
                period = config.params.get("period", 20)
                if len(closes) >= period:
                    ma = np.mean(closes[-period:])
                    value = float(latest_close / ma - 1) * 100
                    if latest_close > ma:
                        signal = "bullish"
                        bullish_count += 1
                        description = f"价格站在{period}日均线上方"
                    else:
                        signal = "bearish"
                        bearish_count += 1
                        description = f"价格跌破{period}日均线"

            elif config.id == "rsi":
                period = config.params.get("period", 14)
                if len(closes) >= period:
                    delta = pd.Series(closes).diff()
                    gain = delta.where(delta > 0, 0).rolling(period).mean().iloc[-1]
                    loss = (-delta.where(delta < 0, 0)).rolling(period).mean().iloc[-1]
                    rs = gain / loss if loss != 0 else 100
                    rsi = 100 - (100 / (1 + rs))
                    value = float(rsi)

                    if rsi > 70:
                        signal = "bearish"
                        bearish_count += 1
                        description = "RSI超买区域"
                    elif rsi < 30:
                        signal = "bullish"
                        bullish_count += 1
                        description = "RSI超卖区域"
                    else:
                        signal = "neutral"
                        description = "RSI正常区间"

            elif config.id == "kdj":
                period = config.params.get("period", 9)
                if len(closes) >= period:
                    rsv = (latest_close - np.min(closes[-period:])) / \
                          (np.max(closes[-period:]) - np.min(closes[-period:])) * 100
                    k = rsv
                    d = 50
                    j = k * 3 - 2 * d
                    value = float(j)

                    if j > 80:
                        signal = "bearish"
                        bearish_count += 1
                        description = "KDJ超买区域"
                    elif j < 20:
                        signal = "bullish"
                        bullish_count += 1
                        description = "KDJ超卖区域"
                    else:
                        signal = "neutral"
                        description = "KDJ正常区间"

            elif config.id == "boll":
                period = config.params.get("period", 20)
                std_mult = config.params.get("std", 2)
                if len(closes) >= period:
                    mid = np.mean(closes[-period:])
                    std_dev = np.std(closes[-period:])
                    upper = mid + std_mult * std_dev
                    lower = mid - std_mult * std_dev
                    value = float((latest_close - lower) / (upper - lower) * 100)

                    if latest_close > upper:
                        signal = "bearish"
                        bearish_count += 1
                        description = "价格突破布林上轨"
                    elif latest_close < lower:
                        signal = "bullish"
                        bullish_count += 1
                        description = "价格跌破布林下轨"
                    else:
                        signal = "neutral"
                        description = "价格在布林带内"

            factor_results.append(FactorResult(
                factorId=config.id,
                name=config.name,
                value=value,
                signal=signal,
                weight=weight,
                description=description
            ))

        # Determine overall signal
        if bullish_count > bearish_count:
            signal = "buy"
            strength = min(5, max(1, bullish_count))
        elif bearish_count > bullish_count:
            signal = "sell"
            strength = min(5, max(1, bearish_count))
        else:
            signal = "watch"
            strength = 1

        return PredictionResult(
            code=code,
            name=stock.name,
            signal=signal,
            strength=strength,
            factors=factor_results,
            timestamp=datetime.now().isoformat()
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/predict/history/{code}")
async def get_prediction_history(code: str) -> List[PredictionResult]:
    """Get prediction history for a stock"""
    # Placeholder - would need database storage
    return []

@app.get("/api/review/{code}")
async def get_review_data(code: str, date: str) -> ReviewData:
    """Get review data for a specific date"""
    try:
        code = normalize_code(code)
        stock = await get_stock(code)

        klines = await get_kline(code, "daily")

        indicators = await get_indicators(code, ["MA", "RSI", "KDJ"])

        # Placeholder predictions - would calculate based on historical data
        predictions = [
            FactorResult(
                factorId="ma5",
                name="MA5",
                value=0,
                signal="neutral",
                weight=1.0,
                description="短期均线信号"
            ),
            FactorResult(
                factorId="rsi",
                name="RSI",
                value=50,
                signal="neutral",
                weight=1.0,
                description="动量指标信号"
            ),
        ]

        return ReviewData(
            code=code,
            name=stock.name,
            date=date,
            klines=klines,
            indicators=indicators,
            predictions=predictions,
            actualSignal="watch",
            winRate=None
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/review/{code}/analyze")
async def analyze_review(code: str, date: str) -> ReviewData:
    """Analyze and generate review data"""
    return await get_review_data(code, date)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
