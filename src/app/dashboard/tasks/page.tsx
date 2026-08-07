"use client";

import React, { useState } from "react";
import { Plus, Search, CheckCircle2, Clock, AlertTriangle, Calendar, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { TASK_STATUS_LABELS, TASK_STATUS_COLORS, PRIORITY_LABELS, PRIORITY_COLORS } from "@/lib/constants";
import type { TaskStatus, Priority } from "@/types/database";

const mockTasks = [
  { id: "t1", title: "Подготовить расчёт для ТОО «СтройИмпорт»", deal: "D-00152", status: "todo" as TaskStatus, priority: "high" as Priority, assigned_to: "Айдар К.", due_date: "2026-08-08T14:00:00Z", created_at: "2026-08-07T09:00:00Z" },
  { id: "t2", title: "Связаться с перевозчиком по грузу SH-000305", deal: "D-00148", status: "in_progress" as TaskStatus, priority: "urgent" as Priority, assigned_to: "Марат Б.", due_date: "2026-08-07T11:30:00Z", created_at: "2026-08-06T16:00:00Z" },
  { id: "t3", title: "Загрузить CMR для отправки в Баку", deal: "D-00150", status: "todo" as TaskStatus, priority: "medium" as Priority, assigned_to: "Динара С.", due_date: "2026-08-08T16:00:00Z", created_at: "2026-08-07T08:00:00Z" },
  { id: "t4", title: "Проверить таможенную декларацию", deal: "D-00146", status: "done" as TaskStatus, priority: "high" as Priority, assigned_to: "Айдар К.", due_date: "2026-08-07T17:00:00Z", created_at: "2026-08-05T10:00:00Z" },
  { id: "t5", title: "Согласовать условия с клиентом по оборудованию", deal: "D-00149", status: "in_progress" as TaskStatus, priority: "high" as Priority, assigned_to: "Айдар К.", due_date: "2026-08-09T12:00:00Z", created_at: "2026-08-06T11:00:00Z" },
  { id: "t6", title: "Оформить страховку на груз из Дубая", deal: "D-00152", status: "todo" as TaskStatus, priority: "medium" as Priority, assigned_to: "Динара С.", due_date: "2026-08-10T10:00:00Z", created_at: "2026-08-07T14:00:00Z" },
  { id: "t7", title: "Подготовить инвойс для Istanbul Textiles", deal: "D-00155", status: "done" as TaskStatus, priority: "low" as Priority, assigned_to: "Марат Б.", due_date: "2026-08-06T18:00:00Z", created_at: "2026-08-04T09:00:00Z" },
];

export default function TasksPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "all">("all");

  const filtered = mockTasks.filter((t) => {
    const matchesSearch = search === "" || t.title.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    todo: mockTasks.filter((t) => t.status === "todo").length,
    in_progress: mockTasks.filter((t) => t.status === "in_progress").length,
    done: mockTasks.filter((t) => t.status === "done").length,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Задачи</h1>
          <p className="text-sm text-muted-foreground mt-1">{filtered.length} задач</p>
        </div>
        <Button size="sm">
          <Plus className="h-4 w-4 mr-1.5" />
          Новая задача
        </Button>
      </div>

      {/* Stats */}
      <div className="flex gap-4">
        <div className="flex items-center gap-2 rounded-lg bg-secondary/50 px-4 py-2">
          <Clock className="h-4 w-4 text-slate-400" />
          <span className="text-sm font-medium">{stats.todo}</span>
          <span className="text-xs text-muted-foreground">к выполнению</span>
        </div>
        <div className="flex items-center gap-2 rounded-lg bg-blue-500/10 px-4 py-2">
          <AlertTriangle className="h-4 w-4 text-blue-400" />
          <span className="text-sm font-medium">{stats.in_progress}</span>
          <span className="text-xs text-muted-foreground">в работе</span>
        </div>
        <div className="flex items-center gap-2 rounded-lg bg-emerald-500/10 px-4 py-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span className="text-sm font-medium">{stats.done}</span>
          <span className="text-xs text-muted-foreground">выполнено</span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Поиск задач..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <div className="flex items-center gap-1">
          {([["all", "Все"], ["todo", "К выполнению"], ["in_progress", "В работе"], ["done", "Выполнено"]] as const).map(([value, label]) => (
            <button
              key={value}
              onClick={() => setStatusFilter(value as TaskStatus | "all")}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${statusFilter === value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tasks list */}
      <div className="space-y-2">
        {filtered.map((task) => (
          <Card key={task.id} className="p-4 hover:border-primary/20 transition-all duration-200">
            <div className="flex items-start gap-3">
              <button className="mt-0.5 flex-shrink-0">
                {task.status === "done" ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                ) : task.status === "in_progress" ? (
                  <div className="h-5 w-5 rounded-full border-2 border-blue-400 flex items-center justify-center">
                    <div className="h-2 w-2 rounded-full bg-blue-400" />
                  </div>
                ) : (
                  <div className="h-5 w-5 rounded-full border-2 border-muted-foreground/30" />
                )}
              </button>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className={`text-sm font-medium ${task.status === "done" ? "line-through text-muted-foreground" : ""}`}>
                    {task.title}
                  </p>
                  <button className="rounded-md p-1 text-muted-foreground hover:bg-accent transition-colors flex-shrink-0">
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex items-center gap-3 mt-2 flex-wrap">
                  <Badge variant="outline" className="text-[10px] py-0">{task.deal}</Badge>
                  <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium" style={{ backgroundColor: `${PRIORITY_COLORS[task.priority]}20`, color: PRIORITY_COLORS[task.priority] }}>
                    {PRIORITY_LABELS[task.priority]}
                  </span>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    {new Date(task.due_date).toLocaleDateString("ru-RU", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                  </div>
                  <div className="flex items-center gap-1.5 ml-auto">
                    <Avatar size="sm">
                      <AvatarFallback>{task.assigned_to.split(" ").map(n => n[0]).join("")}</AvatarFallback>
                    </Avatar>
                    <span className="text-xs text-muted-foreground">{task.assigned_to}</span>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
