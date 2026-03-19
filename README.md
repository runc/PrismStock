# PrismStock

个股走势预测与复盘工具 - 通过多维度参数因子辅助预测当日行情走势

## 技术栈

- **前端**: Next.js 14 + React 18 + TypeScript + shadcn/ui + Tailwind CSS
- **后端**: Python 3.12 + FastAPI + uv
- **包管理**: pnpm (monorepo with Turborepo)
- **数据**: akshare (免费金融数据)

## 项目结构

```
PrismStock/
├── apps/
│   ├── web/              # Next.js 前端应用
│   └── api/              # FastAPI 后端服务 (uv + .venv)
├── packages/
│   ├── ui/               # 共享UI组件
│   ├── types/            # TypeScript类型定义
│   └── api-client/       # API客户端
├── SPEC.md               # 项目规格文档
└── package.json
```

## 快速开始

### 前置要求

- Node.js >= 20.0.0
- pnpm >= 9.0.0
- Python >= 3.12 (后端)
- uv (后端包管理器)

### 1. 安装 uv (如果没有)

```bash
# macOS/Linux
curl -LsSf https://astral.sh/uv/install.sh | sh

# 或使用 pip
pip install uv
```

### 2. 安装前端依赖

```bash
# 安装 pnpm (如果没有)
npm install -g pnpm

# 安装所有前端依赖
pnpm install
```

### 3. 启动后端 API

```bash
cd apps/api

# 创建虚拟环境并安装依赖
uv sync

# 启动开发服务器
uv run uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

后端将在 http://localhost:8000 启动

### 4. 启动前端

```bash
cd apps/web
pnpm dev
```

前端将在 http://localhost:3000 启动

### 或者使用根目录快捷命令

```bash
# 安装所有依赖
pnpm install

# 启动后端 (需要先 cd apps/api && uv sync)
pnpm api:dev

# 启动前端
pnpm web dev
```

## 功能特性

### 行情概览
- 股票搜索与快速切换
- 实时行情数据展示
- 自选股管理

### K线分析
- 多周期K线（日/周/月/分钟）
- 技术指标叠加（MA、MACD、KDJ、RSI、BOLL）
- 成交量分析

### 因子预测
- 可配置参数因子
- 趋势类因子（MA组合）
- 动量类因子（RSI、KDJ）
- 波动类因子（BOLL、ATR）
- 量能类因子（VOL_MA、量比）
- 情绪类因子（涨跌幅、换手率）
- 综合信号输出（买入/卖出/观望）

### 盘后复盘
- 历史日期回测
- 预测与实际走势对比
- 胜率统计分析

## uv 命令参考

```bash
cd apps/api

uv sync          # 同步依赖，创建 .venv
uv run <cmd>     # 在虚拟环境中运行命令
uv add <package> # 添加依赖
uv lock          # 更新锁文件
uv tree          # 查看依赖树
uv run python     # 进入 Python REPL
```

## 因子说明

| 因子类别 | 名称 | 参数 | 说明 |
|---------|------|-----|------|
| 趋势类 | MA5/10/20/60 | period | 移动平均线组合 |
| 动量类 | RSI | period (14) | 相对强弱指数 |
|        | KDJ | period (9) | 随机指标 |
| 波动类 | BOLL | period (20), std (2) | 布林带 |
|        | ATR | period (14) | 平均真实波幅 |
| 量能类 | VOL_MA | period | 成交量均线 |
|        | 量比 | threshold | 量能突变检测 |
| 情绪类 | 涨跌幅 | threshold | 涨跌停检测 |
|        | 换手率 | threshold | 活跃度检测 |

## 注意事项

- 本工具仅供辅助参考，不构成投资建议
- 股市有风险，投资需谨慎
- 数据来源为免费API，可能存在延迟

## License

MIT
