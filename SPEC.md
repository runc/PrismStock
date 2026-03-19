# PrismStock - 个股走势预测与复盘工具

## 1. Concept & Vision

PrismStock 是一款专业的个股行情分析工具，通过多维度参数因子辅助预测当日走势，同时作为盘后复盘的专业助手。界面以深邃的金融终端风格呈现，数据可视化清晰锐利，让投资者快速捕捉市场信号。

## 2. Design Language

### Aesthetic Direction
- **风格**: 专业金融终端风格，深色主题，高数据密度
- **参考**: Bloomberg Terminal + Modern Trading Platforms

### Color Palette
```
--bg-primary: #0a0e17        // 深邃夜空背景
--bg-secondary: #111827      // 卡片/面板背景
--bg-tertiary: #1f2937       // 输入/hover 背景
--border: #374151            // 边框色
--text-primary: #f9fafb      // 主文字
--text-secondary: #9ca3af    // 次要文字
--text-muted: #6b7280        // 暗淡文字
--accent-green: #10b981      // 涨/买入信号
--accent-red: #ef4444        // 跌/卖出信号
--accent-yellow: #f59e0b     // 警示/注意
--accent-blue: #3b82f6       // 主强调/链接
--accent-purple: #8b5cf6     // 特殊指标
```

### Typography
- **主字体**: "JetBrains Mono" (数字/代码), "Inter" (UI文字)
- **数字显示**: 等宽字体，字重500-700

### Motion
- 数据更新: 0.15s ease-out 淡入
- 卡片hover: 0.2s transform scale(1.01)
- 页面切换: 0.3s fade-in
- 涨跌指示: 闪烁动画 0.5s

## 3. Layout & Structure

### 整体布局
```
┌─────────────────────────────────────────────────────────┐
│  Header: Logo + 股票搜索 + 时间                          │
├────────────┬────────────────────────────────────────────┤
│            │                                            │
│  Sidebar   │              Main Content                  │
│  - 行情    │  ┌──────────────────────────────────────┐  │
│  - 预测    │  │  K线/分时图                            │  │
│  - 因子    │  └──────────────────────────────────────┘  │
│  - 复盘    │  ┌────────┬────────┬────────┬──────────┐  │
│  - 设置    │  │ 指标卡  │ 指标卡  │ 指标卡  │  指标卡   │  │
│            │  └────────┴────────┴────────┴──────────┘  │
│            │  ┌──────────────────────────────────────┐  │
│            │  │  因子配置面板                         │  │
│            │  └──────────────────────────────────────┘  │
└────────────┴────────────────────────────────────────────┘
```

### 页面结构
1. **Dashboard** - 概览与快速访问
2. **K线分析** - 完整K线图表与技术指标
3. **因子预测** - 参数因子配置与走势预测
4. **盘后复盘** - 历史数据回测与分析
5. **自选股管理** - 关注的股票列表

## 4. Features & Interactions

### 核心功能

#### 4.1 股票搜索与选择
- 实时搜索股票代码/名称
- 支持沪深A股、港股、美股
- 最近访问历史
- 自选股快速切换

#### 4.2 K线图表
- 支持日线、周线、月线、分时、5分钟、15分钟、60分钟
- 叠加指标: MA、EMA、MACD、KDJ、RSI、BOLL、VOL
- 缩放、拖拽、十字光标
- 点击查看具体点位数据

#### 4.3 因子预测面板
可配置因子:
| 因子类别 | 参数 | 说明 |
|---------|------|-----|
| 趋势类 | MA周期(5,10,20,60) | 移动平均线组合 |
| 动量类 | RSI周期(14) | 相对强弱指数 |
|          | KDJ参数(9,3,3) | 随机指标 |
| 波动类 | BOLL周期(20,2) | 布林带 |
|          | ATR周期(14) | 平均真实波幅 |
| 量能类 | VOL_MA周期 | 成交量均线 |
|          | 量比阈值 | 量能突变检测 |
| 情绪类 | 涨跌幅阈值 | 涨跌停检测 |
|          | 换手率阈值 | 活跃度检测 |

#### 4.4 预测信号
- 买入信号: 多个因子共振看涨
- 卖出信号: 多个因子共振看跌
- 观望信号: 因子矛盾
- 信号强度: 1-5星评级

#### 4.5 盘后复盘
- 选定日期的历史数据回放
- 当日信号与实际走势对比
- 胜率统计
- 异常点标注

### 交互细节
- 股票卡片: hover 显示快速操作按钮
- 指标切换: 点击标签页即时切换
- 因子滑块: 拖拽实时预览
- 预测按钮: 点击后显示加载动画(脉冲点)
- 数据刷新: 自动/手动双模式

## 5. Component Inventory

### Header
- Logo (PrismStock 文字logo)
- 搜索框 (带自动补全)
- 当前时间显示
- 刷新按钮

### Sidebar
- 导航菜单项
- 收缩/展开状态
- 活动状态高亮

### StockCard
- 股票代码/名称
- 当前价格 + 涨跌额/百分比
- 迷你走势图
- 状态: 正常、涨停、跌停、停牌

### Chart Components
- KLineChart (主图)
- IndicatorPanel (指标面板)
- VolumeChart (成交量)
- CrosshairCursor (十字光标)

### FactorCard
- 因子名称
- 当前值
- 状态指示 (看涨/看跌/中性)
- 配置按钮

### SignalBadge
- 信号类型 (买入/卖出/观望)
- 强度星级
- 悬浮详情

### ConfigPanel
- 因子配置表单
- 预设模板选择
- 应用/重置按钮

## 6. Technical Approach

### 技术栈
```
Frontend:
  - Next.js 14 (App Router)
  - React 18
  - TypeScript
  - shadcn/ui
  - Tailwind CSS
  - Recharts / Lightweight-charts
  - Zustand (状态管理)
  - React Query (数据获取)

Backend:
  - Python 3.12
  - FastAPI
  - Pandas (数据处理)
  - NumPy (计算)
  - APScheduler (定时任务)

Infrastructure:
  - pnpm (包管理)
  - monorepo (turborepo)
```

### Monorepo 结构
```
PrismStock/
├── apps/
│   ├── web/              # Next.js 前端
│   └── api/              # Python FastAPI 后端
├── packages/
│   ├── ui/               # 共享UI组件
│   ├── types/            # 共享TypeScript类型
│   └── api-client/       # API客户端
├── package.json
├── pnpm-workspace.yaml
└── turbo.json
```

### API 设计

#### 股票数据
```
GET  /api/stock/search?q={query}     # 搜索股票
GET  /api/stock/{code}               # 获取股票基本信息
GET  /api/stock/{code}/kline?type={type}&start={}&end={}  # K线数据
GET  /api/stock/{code}/realtime      # 实时行情
```

#### 技术指标
```
GET  /api/stock/{code}/indicator?type={type}&params={}  # 计算指标
```

#### 因子预测
```
POST /api/predict                    # 预测请求
     body: { code, factors[], date? }
     response: { signal, strength, factors_result[] }

GET  /api/predict/history/{code}     # 预测历史
```

#### 复盘数据
```
GET  /api/review/{code}?date={date}  # 获取复盘数据
POST /api/review/analyze             # 分析指定日期
```

### 数据模型
```typescript
interface Stock {
  code: string;          // 股票代码 000001.SZ
  name: string;          // 股票名称
  price: number;         // 当前价格
  change: number;         // 涨跌额
  changePercent: number; // 涨跌幅
  volume: number;        // 成交量
  amount: number;        // 成交额
  high: number;          // 最高价
  low: number;           // 最低价
  open: number;          // 开盘价
  close: number;         // 昨收价
}

interface KLine {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface Factor {
  id: string;
  name: string;
  category: 'trend' | 'momentum' | 'volatility' | 'volume' | 'sentiment';
  params: Record<string, number>;
  value: number;
  signal: 'bullish' | 'bearish' | 'neutral';
}

interface PredictionResult {
  code: string;
  signal: 'buy' | 'sell' | 'watch';
  strength: number;      // 1-5
  factors: FactorResult[];
  timestamp: string;
}
```

## 7. 数据来源

- **免费数据**: akshare / tushare (Python库)
- **实时行情**: 东方财富/新浪财经 API
- **本地缓存**: SQLite/Redis

## 8. 开发阶段

### Phase 1 - 基础框架
- [ ] Monorepo 初始化
- [ ] 前端框架搭建
- [ ] 后端框架搭建
- [ ] 基础组件库

### Phase 2 - 核心功能
- [ ] 股票搜索
- [ ] K线图表
- [ ] 技术指标计算

### Phase 3 - 预测系统
- [ ] 因子配置
- [ ] 预测算法
- [ ] 信号生成

### Phase 4 - 复盘工具
- [ ] 历史数据
- [ ] 回测分析
- [ ] 统计报表
