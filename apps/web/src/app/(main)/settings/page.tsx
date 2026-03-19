"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@prismstock/ui";
import { Button } from "@prismstock/ui";
import { Switch } from "@prismstock/ui";
import { useState } from "react";
import { Settings as SettingsIcon, Bell, Database, Clock, Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/theme-provider";

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const [settings, setSettings] = useState({
    autoRefresh: true,
    soundAlert: false,
    refreshInterval: 30,
  });

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <h1 className="text-2xl font-bold">设置</h1>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {theme === "dark" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            主题设置
          </CardTitle>
          <CardDescription>切换应用显示主题</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">深色模式</p>
              <p className="text-sm text-muted-foreground">
                {theme === "dark" ? "当前使用深色主题" : "当前使用浅色主题"}
              </p>
            </div>
            <Switch
              checked={theme === "dark"}
              onCheckedChange={toggleTheme}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            行情设置
          </CardTitle>
          <CardDescription>配置行情数据获取和显示方式</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">自动刷新</p>
              <p className="text-sm text-muted-foreground">自动获取最新行情数据</p>
            </div>
            <Switch
              checked={settings.autoRefresh}
              onCheckedChange={(checked) => setSettings({ ...settings, autoRefresh: checked })}
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">刷新间隔</p>
              <p className="text-sm text-muted-foreground">行情自动刷新频率（秒）</p>
            </div>
            <select
              className="bg-background border rounded px-3 py-2"
              value={settings.refreshInterval}
              onChange={(e) => setSettings({ ...settings, refreshInterval: Number(e.target.value) })}
            >
              <option value={10}>10秒</option>
              <option value={30}>30秒</option>
              <option value={60}>60秒</option>
              <option value={300}>5分钟</option>
            </select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            提醒设置
          </CardTitle>
          <CardDescription>配置预警和提醒功能</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">声音提醒</p>
              <p className="text-sm text-muted-foreground">到达目标价时播放提示音</p>
            </div>
            <Switch
              checked={settings.soundAlert}
              onCheckedChange={(checked) => setSettings({ ...settings, soundAlert: checked })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            数据设置
          </CardTitle>
          <CardDescription>管理本地数据和缓存</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">清除缓存</p>
              <p className="text-sm text-muted-foreground">清除本地存储的行情数据和设置</p>
            </div>
            <Button variant="outline">清除</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <SettingsIcon className="h-5 w-5" />
            关于
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <p><strong>PrismStock</strong> - 个股走势预测与复盘工具</p>
            <p className="text-muted-foreground">版本: 0.1.0</p>
            <p className="text-muted-foreground">
              本工具仅供辅助参考，不构成投资建议。股市有风险，投资需谨慎。
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
