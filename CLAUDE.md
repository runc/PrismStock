# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

PrismStock is a stock analysis tool that uses multi-factor models to predict intraday stock movements and serves as a post-market review tool. Built as a monorepo with pnpm workspaces and Turborepo.

## Architecture

```
PrismStock/
├── apps/
│   ├── web/                    # Next.js 14 frontend (App Router)
│   │   ├── src/app/(main)/     # Route pages: /, /analysis, /predict, /review, /settings
│   │   ├── src/components/     # Layout components (sidebar, header, stock-card, search-stock)
│   │   ├── src/lib/            # Utilities + mock data generators
│   │   └── src/store/          # Zustand stores (stock-store, factor-store)
│   └── api/                    # Python FastAPI backend
│       └── main.py             # API endpoints using akshare for stock data
├── packages/
│   ├── ui/                     # Shared shadcn/ui components
│   ├── types/                  # TypeScript interfaces (Stock, KLine, Factor, PredictionResult, etc.)
│   └── api-client/             # API client functions for backend communication
├── pnpm-workspace.yaml
└── turbo.json
```

## Commands

```bash
# Frontend (Next.js)
cd apps/web && pnpm dev          # Start dev server on :3000
cd apps/web && pnpm build        # Production build

# Backend (FastAPI + uv)
cd apps/api && uv sync           # Create .venv and install dependencies
cd apps/api && uv run uvicorn main:app --reload --port 8000  # Start API on :8000

# Root monorepo commands
pnpm install                     # Install all workspace dependencies
pnpm build                       # Build all packages via turbo
pnpm format                      # Format code with prettier
```

## Key Technical Notes

- **Next.js Config**: Uses `next.config.mjs` (not `.ts`) - Next.js 14 does not support TypeScript config files
- **Python Runtime**: Uses `uv` for Python package management with `.venv` virtual environment
- **Chart Library**: Uses `lightweight-charts` for K-line rendering (TradingView's library)
- **State Management**: Zustand for frontend state, persisted to localStorage
- **API Client**: Frontend uses mock data by default; real API integration via `@prismstock/api-client`

## Data Flow

1. User selects stock via `SearchStock` component → updates `useStockStore`
2. Pages read from Zustand stores which contain mock data or API-fetched data
3. K-line charts rendered with `lightweight-charts` using generated mock data
4. Factor predictions computed from indicator calculations (MA, RSI, KDJ, BOLL)

## Factor System

Factors are configured in `useFactorStore` with categories:
- **trend**: MA5/10/20/60
- **momentum**: RSI, KDJ
- **volatility**: BOLL, ATR
- **volume**: VOL_MA, 量比
- **sentiment**: 涨跌幅, 换手率

Prediction signal = "buy" | "sell" | "watch" with strength 1-5 based on factor consensus.
