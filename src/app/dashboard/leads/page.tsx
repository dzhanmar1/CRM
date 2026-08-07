"use client";

import React, { useState } from "react";
import {
  Plus, Search, Filter, MoreHorizontal, Phone,
  Mail, MessageCircle, ArrowRightCircle, Trash2,
  UserPlus, ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatRelativeTime, getInitials } from "@/lib/utils";
import {
  LEAD_SOURCE_LABELS,
  LEAD_STATUS_LABELS,
  LEAD_STATUS_COLORS,
  PRIORITY_LABELS,
  PRIORITY_COLORS,
  TRANSPORT_TYPE_LABELS,
} from "@/lib/constants";
import type { Lead, LeadSource, LeadStatus, Priority, TransportType } from "@/types/database";

// Mock leads
const mockLeads: (Lead & { assignee_name?: string })[] = [
  {
    id: "l1", organization_id: "org1", contact_id: null, company_id: null,
    title: "Перевозка электроники из Гуанчжоу", source: "whatsapp" as LeadSource,
    status: "new" as LeadStatus, priority: "high" as Priority,
    cargo_description: "Партия смартфонов, 500 шт", origin_city: "Гуанчжоу",
    destination_city: "Астана", transport_type: "auto" as TransportType,
    estimated_weight: 2500, estimated_volume: 15, assigned_to: "u1",
    converted_deal_id: null, notes: null, tags: ["электроника"],
    deleted_at: null, created_at: "2026-08-07T09:30:00Z", updated_at: "2026-08-07T09:30:00Z",
    assignee_name: "Айдар К.",
  },
  {
    id: "l2", organization_id: "org1", contact_id: null, company_id: null,
    title: "Импорт текстиля из Турции", source: "website" as LeadSource,
    status: "contacted" as LeadStatus, priority: "medium" as Priority,
    cargo_description: "Ткани и готовая одежда", origin_city: "Стамбул",
    destination_city: "Алматы", transport_type: "air" as TransportType,
    estimated_weight: 800, estimated_volume: 6, assigned_to: "u2",
    converted_deal_id: null, notes: null, tags: ["текстиль"],
    deleted_at: null, created_at: "2026-08-06T14:00:00Z", updated_at: "2026-08-06T15:30:00Z",
    assignee_name: "Динара С.",
  },
  {
    id: "l3", organization_id: "org1", contact_id: null, company_id: null,
    title: "Доставка оборудования из Германии", source: "phone" as LeadSource,
    status: "qualified" as LeadStatus, priority: "urgent" as Priority,
    cargo_description: "Промышленное оборудование Siemens", origin_city: "Мюнхен",
    destination_city: "Астана", transport_type: "multimodal" as TransportType,
    estimated_weight: 12000, estimated_volume: 45, assigned_to: "u1",
    converted_deal_id: null, notes: "Клиент готов подписать контракт на следующей неделе",
    tags: ["оборудование", "VIP"],
    deleted_at: null, created_at: "2026-08-05T10:00:00Z", updated_at: "2026-08-07T11:00:00Z",
    assignee_name: "Айдар К.",
  },
  {
    id: "l4", organization_id: "org1", contact_id: null, company_id: null,
    title: "Экспорт зерновых в Узбекистан", source: "referral" as LeadSource,
    status: "new" as LeadStatus, priority: "medium" as Priority,
    cargo_description: "Пшеница, 200 тонн", origin_city: "Костанай",
    destination_city: "Ташкент", transport_type: "rail" as TransportType,
    estimated_weight: 200000, estimated_volume: null, assigned_to: null,
    converted_deal_id: null, notes: null, tags: ["зерно", "экспорт"],
    deleted_at: null, created_at: "2026-08-07T16:00:00Z", updated_at: "2026-08-07T16:00:00Z",
  },
  {
    id: "l5", organization_id: "org1", contact_id: null, company_id: null,
    title: "Перевозка фармацевтики из Индии", source: "email" as LeadSource,
    status: "contacted" as LeadStatus, priority: "high" as Priority,
    cargo_description: "Медицинские препараты, температурный режим", origin_city: "Мумбаи",
    destination_city: "Алматы", transport_type: "air" as TransportType,
    estimated_weight: 500, estimated_volume: 3, assigned_to: "u2",
    converted_deal_id: null, notes: "Требуется рефрижераторный контейнер",
    tags: ["фарма", "спецгруз"],
    deleted_at: null, created_at: "2026-08-04T08:00:00Z", updated_at: "2026-08-06T12:00:00Z",
    assignee_name: "Динара С.",
  },
  {
    id: "l6", organization_id: "org1", contact_id: null, company_id: null,
    title: "Перевозка мебели из Китая", source: "telegram" as LeadSource,
    status: "converted" as LeadStatus, priority: "low" as Priority,
    cargo_description: "Офисная мебель", origin_city: "Фошань",
    destination_city: "Астана", transport_type: "auto" as TransportType,
    estimated_weight: 5000, estimated_volume: 30, assigned_to: "u3",
    converted_deal_id: "d1", notes: null, tags: ["мебель"],
    deleted_at: null, created_at: "2026-08-01T10:00:00Z", updated_at: "2026-08-03T14:00:00Z",
    assignee_name: "Марат Б.",
  },
];

const sourceIcons: Record<LeadSource, React.ReactNode> = {
  website: <span className="text-blue-400">🌐</span>,
  whatsapp: <MessageCircle className="h-3.5 w-3.5 text-emerald-400" />,
  telegram: <MessageCircle className="h-3.5 w-3.5 text-blue-400" />,
  phone: <Phone className="h-3.5 w-3.5 text-violet-400" />,
  email: <Mail className="h-3.5 w-3.5 text-amber-400" />,
  referral: <UserPlus className="h-3.5 w-3.5 text-pink-400" />,
  manual: <Plus className="h-3.5 w-3.5 text-slate-400" />,
  other: <Plus className="h-3.5 w-3.5 text-slate-400" />,
};

export default function LeadsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<LeadStatus | "all">("all");

  const filteredLeads = mockLeads.filter((lead) => {
    const matchesSearch =
      search === "" ||
      lead.title.toLowerCase().includes(search.toLowerCase()) ||
      lead.origin_city?.toLowerCase().includes(search.toLowerCase()) ||
      lead.destination_city?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || lead.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Лиды</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {filteredLeads.length} заявок
          </p>
        </div>
        <Button size="sm">
          <Plus className="h-4 w-4 mr-1.5" />
          Новый лид
        </Button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Поиск по названию, городу..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-1">
          {(
            [
              ["all", "Все"],
              ["new", "Новые"],
              ["contacted", "Связались"],
              ["qualified", "Квалиф."],
              ["converted", "Конверт."],
              ["lost", "Потерян."],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              onClick={() => setStatusFilter(value as LeadStatus | "all")}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                statusFilter === value
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Leads table */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Заявка
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Источник
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Маршрут
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Тип
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Статус
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Менеджер
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Создан
                </th>
                <th className="w-10"></th>
              </tr>
            </thead>
            <tbody>
              {filteredLeads.map((lead) => (
                <tr
                  key={lead.id}
                  className="border-b border-border/50 hover:bg-accent/30 transition-colors cursor-pointer"
                >
                  <td className="py-3 px-4">
                    <div>
                      <p className="text-sm font-medium">{lead.title}</p>
                      {lead.cargo_description && (
                        <p className="text-xs text-muted-foreground mt-0.5 truncate max-w-[250px]">
                          {lead.cargo_description}
                        </p>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1.5">
                      {sourceIcons[lead.source]}
                      <span className="text-xs text-muted-foreground">
                        {LEAD_SOURCE_LABELS[lead.source]}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-sm">
                      {lead.origin_city} → {lead.destination_city}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {lead.transport_type && (
                      <span className="text-xs text-muted-foreground">
                        {TRANSPORT_TYPE_LABELS[lead.transport_type]}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium"
                      style={{
                        backgroundColor: `${LEAD_STATUS_COLORS[lead.status]}20`,
                        color: LEAD_STATUS_COLORS[lead.status],
                      }}
                    >
                      {LEAD_STATUS_LABELS[lead.status]}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {lead.assignee_name ? (
                      <div className="flex items-center gap-2">
                        <Avatar size="sm">
                          <AvatarFallback>
                            {lead.assignee_name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-xs">{lead.assignee_name}</span>
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-xs text-muted-foreground">
                      {formatRelativeTime(lead.created_at)}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <button className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors">
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
