#!/bin/bash
# PrismStock 安装脚本

set -e

echo "🚀 开始安装 PrismStock..."

# 检查 pnpm
if ! command -v pnpm &> /dev/null; then
    echo "📦 安装 pnpm..."
    npm install -g pnpm
fi

# 安装根目录依赖
echo "📦 安装根目录依赖..."
pnpm install

# 安装后端依赖
echo "📦 安装后端依赖..."
cd apps/api
pnpm install
cd ../..

# 安装前端依赖
echo "📦 安装前端依赖..."
cd apps/web
pnpm install
cd ../..

echo "✅ 安装完成!"
echo ""
echo "启动方式:"
echo "  后端: cd apps/api && pnpm dev"
echo "  前端: cd apps/web && pnpm dev"
echo ""
echo "访问 http://localhost:3000 查看应用"
