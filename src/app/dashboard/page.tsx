"use client";

import React from "react";
import {
  TrendingUp, TrendingDown, Users, Handshake,
  Truck, Receipt, ArrowUpRight, ArrowDownRight,
  Clock, CheckCircle2, AlertTriangle, Package,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatCurrency, formatRelativeTime } from "@/lib/utils";

// Mock data for demonstration
const kpiData = [
  {
    title: "Активные сделки",
    value: 47,
    change: +12.5,
    icon: Handshake,
    color: "text-indigo-400",
    bgColor: "bg-indigo-500/10",
  },
  {
    title: "Новые лиды (неделя)",
    value: 23,
    change: +8.3,
    icon: Users,
    color: "text-violet-400",
    bgColor: "bg-violet-500/10",
  },
  {
    title: "Доход (месяц)",
    value: 12450000,
    isCurrency: true,
    change: +15.2,
    icon: Receipt,
    color: "text-emerald-400",
    bgColor: "bg-emerald-500/10",
  },
  {
    title: "Грузов в пути",
    value: 18,
    change: -3.1,
    icon: Truck,
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
  },
];

const pipelineData = [
  { stage: "Новая заявка", count: 8, color: "#6366f1", width: "16%" },
  { stage: "Расчёт", count: 12, color: "#8b5cf6", width: "24%" },
  { stage: "Согласование", count: 7, color: "#a855f7", width: "14%" },
  { stage: "Документы", count: 5, color: "#ec4899", width: "10%" },
  { stage: "В пути", count: 10, color: "#f59e0b", width: "20%" },
  { stage: "Растаможка", count: 3, color: "#f97316", width: "6%" },
  { stage: "Доставлен", count: 2, color: "#22c55e", width: "4%" },
];

const recentActivities = [
  {
    id: 1,
    user: "Айдар К.",
    initials: "АК",
    action: "создал сделку",
    target: "D-00154 — Шэньчжэнь → Астана (авто)",
    time: new Date(Date.now() - 25 * 60000).toISOString(),
    type: "deal",
  },
  {
    id: 2,
    user: "Марат Б.",
    initials: "МБ",
    action: "изменил статус груза",
    target: "SH-000312 — На таможне",
    time: new Date(Date.now() - 45 * 60000).toISOString(),
    type: "shipment",
  },
  {
    id: 3,
    user: "Динара С.",
    initials: "ДС",
    action: "добавила комментарий к",
    target: "D-00149 — Стамбул → Алматы (авиа)",
    time: new Date(Date.now() - 90 * 60000).toISOString(),
    type: "comment",
  },
  {
    id: 4,
    user: "Айдар К.",
    initials: "АК",
    action: "конвертировал лид в сделку",
    target: "Лид #234 — ТОО «КазТранс»",
    time: new Date(Date.now() - 120 * 60000).toISOString(),
    type: "lead",
  },
  {
    id: 5,
    user: "Система",
    initials: "СИ",
    action: "оплата получена",
    target: "INV-2026-0087 — 2 450 000 ₸",
    time: new Date(Date.now() - 180 * 60000).toISOString(),
    type: "payment",
  },
];

const todayTasks = [
  {
    id: 1,
    title: "Подготовить расчёт для ТОО «СтройИмпорт»",
    deal: "D-00152",
    priority: "high" as const,
    dueTime: "14:00",
    done: false,
  },
  {
    id: 2,
    title: "Связаться с перевозчиком по грузу SH-000305",
    deal: "D-00148",
    priority: "urgent" as const,
    dueTime: "11:30",
    done: true,
  },
  {
    id: 3,
    title: "Загрузить CMR для отправки в Баку",
    deal: "D-00150",
    priority: "medium" as const,
    dueTime: "16:00",
    done: false,
  },
  {
    id: 4,
    title: "Проверить таможенную декларацию",
    deal: "D-00146",
    priority: "high" as const,
    dueTime: "17:00",
    done: false,
  },
];

const priorityConfig = {
  low: { label: "Низкий", color: "bg-slate-500/20 text-slate-400" },
  medium: { label: "Средний", color: "bg-blue-500/20 text-blue-400" },
  high: { label: "Высокий", color: "bg-amber-500/20 text-amber-400" },
  urgent: { label: "Срочный", color: "bg-red-500/20 text-red-400" },
};

const topRoutes = [
  { name: "Шэньчжэнь → Астана", type: "auto", deals: 14, revenue: 4200000 },
  { name: "Стамбул → Алматы", type: "air", deals: 9, revenue: 3150000 },
  { name: "Хоргос → Астана", type: "auto", deals: 8, revenue: 1680000 },
  { name: "Дубай → Астана", type: "air", deals: 6, revenue: 2100000 },
  { name: "Москва → Астана", type: "rail", deals: 5, revenue: 950000 },
];

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold">Добро пожаловать 👋</h1>
        <p className="text-muted-foreground mt-1">
          Обзор активности за{" "}
          {new Date().toLocaleDateString("ru-RU", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiData.map((kpi) => (
          <Card
            key={kpi.title}
            className="hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300"
          >
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">{kpi.title}</p>
                  <p className="text-2xl font-bold">
                    {kpi.isCurrency
                      ? formatCurrency(kpi.value, "KZT")
                      : kpi.value}
                  </p>
                </div>
                <div className={`rounded-lg p-2.5 ${kpi.bgColor}`}>
                  <kpi.icon className={`h-5 w-5 ${kpi.color}`} />
                </div>
              </div>
              <div className="mt-3 flex items-center gap-1.5 text-xs">
                {kpi.change > 0 ? (
                  <>
                    <ArrowUpRight className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="text-emerald-400 font-medium">
                      +{kpi.change}%
                    </span>
                  </>
                ) : (
                  <>
                    <ArrowDownRight className="h-3.5 w-3.5 text-red-400" />
                    <span className="text-red-400 font-medium">
                      {kpi.change}%
                    </span>
                  </>
                )}
                <span className="text-muted-foreground">vs прошлый месяц</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pipeline + Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Pipeline Overview */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Воронка сделок</CardTitle>
              <Badge variant="secondary">47 сделок</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Pipeline bar */}
            <div className="flex h-10 w-full overflow-hidden rounded-lg">
              {pipelineData.map((stage) => (
                <div
                  key={stage.stage}
                  className="flex items-center justify-center text-[11px] font-medium text-white transition-all duration-300 hover:opacity-80 first:rounded-l-lg last:rounded-r-lg"
                  style={{
                    backgroundColor: stage.color,
                    width: stage.width,
                    minWidth: stage.count > 0 ? "30px" : "0",
                  }}
                  title={`${stage.stage}: ${stage.count}`}
                >
                  {stage.count}
                </div>
              ))}
            </div>
            {/* Legend */}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {pipelineData.map((stage) => (
                <div key={stage.stage} className="flex items-center gap-2 text-xs">
                  <div
                    className="h-2.5 w-2.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: stage.color }}
                  />
                  <span className="text-muted-foreground truncate">
                    {stage.stage}
                  </span>
                  <span className="font-semibold ml-auto">{stage.count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Today's Tasks */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Задачи на сегодня</CardTitle>
              <Badge variant="outline">
                {todayTasks.filter((t) => !t.done).length} осталось
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {todayTasks.map((task) => (
              <div
                key={task.id}
                className={`flex items-start gap-3 rounded-lg p-2.5 transition-colors hover:bg-accent/50 ${
                  task.done ? "opacity-50" : ""
                }`}
              >
                <button className="mt-0.5 flex-shrink-0">
                  {task.done ? (
                    <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400" />
                  ) : (
                    <div className="h-4.5 w-4.5 rounded-full border-2 border-muted-foreground/30" />
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-sm leading-snug ${
                      task.done ? "line-through text-muted-foreground" : ""
                    }`}
                  >
                    {task.title}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[11px] text-muted-foreground">
                      {task.deal}
                    </span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${
                        priorityConfig[task.priority].color
                      }`}
                    >
                      {task.dueTime}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Activities + Top Routes */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Activities */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Последние действия</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            {recentActivities.map((activity) => (
              <div
                key={activity.id}
                className="flex items-start gap-3 rounded-lg p-2.5 transition-colors hover:bg-accent/50"
              >
                <Avatar size="sm">
                  <AvatarFallback>{activity.initials}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm">
                    <span className="font-medium">{activity.user}</span>{" "}
                    <span className="text-muted-foreground">
                      {activity.action}
                    </span>{" "}
                    <span className="font-medium text-primary">
                      {activity.target}
                    </span>
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {formatRelativeTime(activity.time)}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Top Routes */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Топ маршруты</CardTitle>
              <Badge variant="secondary">За месяц</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {topRoutes.map((route, i) => (
              <div
                key={route.name}
                className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-accent/50"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{route.name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[11px] text-muted-foreground">
                      {route.deals} сделок
                    </span>
                    <span className="text-[11px] text-emerald-400 font-medium">
                      {formatCurrency(route.revenue, "KZT")}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
