"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, LineChart, Line, AreaChart, Area } from "recharts";
import { formatCurrency } from "@/lib/utils";
import { TrendingUp, TrendingDown, DollarSign, Users, Truck, Package } from "lucide-react";

const revenueData = [
  { name: "Янв", revenue: 4500000, margin: 1200000 },
  { name: "Фев", revenue: 5200000, margin: 1500000 },
  { name: "Мар", revenue: 4800000, margin: 1300000 },
  { name: "Апр", revenue: 6100000, margin: 1800000 },
  { name: "Май", revenue: 5900000, margin: 1700000 },
  { name: "Июн", revenue: 7500000, margin: 2300000 },
  { name: "Июл", revenue: 8200000, margin: 2600000 },
  { name: "Авг", revenue: 9500000, margin: 3100000 },
];

const shipmentsByType = [
  { name: "Авто", value: 145, color: "#60a5fa" }, // blue-400
  { name: "Авиа", value: 56, color: "#a78bfa" }, // violet-400
  { name: "ЖД", value: 89, color: "#fbbf24" }, // amber-400
  { name: "Море", value: 24, color: "#22d3ee" }, // cyan-400
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border border-border bg-card p-3 shadow-lg">
        <p className="mb-2 text-sm font-semibold">{label}</p>
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex items-center gap-2 text-xs">
            <div className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="text-muted-foreground">{entry.name}:</span>
            <span className="font-medium">{formatCurrency(entry.value, "KZT")}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Аналитика</h1>
          <p className="text-sm text-muted-foreground mt-1">Показатели бизнеса за 2026 год</p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline" className="px-3 py-1 text-sm font-medium">Квартал 3</Badge>
          <Badge variant="secondary" className="px-3 py-1 text-sm font-medium">Год: 2026</Badge>
        </div>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Общий доход</p>
                <p className="text-2xl font-bold mt-1">51.7M ₸</p>
              </div>
              <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-400"><DollarSign className="h-5 w-5" /></div>
            </div>
            <div className="mt-3 flex items-center gap-1 text-xs text-emerald-400">
              <TrendingUp className="h-3 w-3" /><span>+24.5% к прошлому году</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Чистая маржа</p>
                <p className="text-2xl font-bold mt-1">15.5M ₸</p>
              </div>
              <div className="rounded-lg bg-blue-500/10 p-2 text-blue-400"><TrendingUp className="h-5 w-5" /></div>
            </div>
            <div className="mt-3 flex items-center gap-1 text-xs text-emerald-400">
              <TrendingUp className="h-3 w-3" /><span>+18.2% к прошлому году</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Новые клиенты</p>
                <p className="text-2xl font-bold mt-1">124</p>
              </div>
              <div className="rounded-lg bg-violet-500/10 p-2 text-violet-400"><Users className="h-5 w-5" /></div>
            </div>
            <div className="mt-3 flex items-center gap-1 text-xs text-emerald-400">
              <TrendingUp className="h-3 w-3" /><span>+12 в этом месяце</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Всего грузов</p>
                <p className="text-2xl font-bold mt-1">314</p>
              </div>
              <div className="rounded-lg bg-amber-500/10 p-2 text-amber-400"><Package className="h-5 w-5" /></div>
            </div>
            <div className="mt-3 flex items-center gap-1 text-xs text-emerald-400">
              <TrendingUp className="h-3 w-3" /><span>+8.4% рост объёма</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Доход и Маржинальность</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorMargin" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`} />
                  <RechartsTooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="revenue" name="Доход" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
                  <Area type="monotone" dataKey="margin" name="Маржа" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorMargin)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Transport Types Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Грузы по типу транспорта</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[200px] w-full mb-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={shipmentsByType} layout="vertical" margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} width={50} />
                  <RechartsTooltip cursor={{ fill: "hsl(var(--accent))" }} contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))', backgroundColor: 'hsl(var(--card))' }} />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                    {shipmentsByType.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2">
              {shipmentsByType.map((type) => (
                <div key={type.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: type.color }} />
                    <span className="text-muted-foreground">{type.name}</span>
                  </div>
                  <span className="font-medium">{type.value} шт</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
