"use client";

import React, { useState } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Plus, Filter, LayoutGrid, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { KanbanColumn } from "@/components/kanban/kanban-column";
import { KanbanCard } from "@/components/kanban/kanban-card";
import type { DealWithRelations, PipelineStage } from "@/types/database";

// Mock pipeline stages
const mockStages: PipelineStage[] = [
  { id: "s1", organization_id: "org1", name: "Новая заявка", slug: "new", color: "#6366f1", position: 0, is_default: true, is_won: false, is_lost: false, created_at: "", updated_at: "" },
  { id: "s2", organization_id: "org1", name: "Расчёт", slug: "calculation", color: "#8b5cf6", position: 1, is_default: false, is_won: false, is_lost: false, created_at: "", updated_at: "" },
  { id: "s3", organization_id: "org1", name: "Согласование", slug: "negotiation", color: "#a855f7", position: 2, is_default: false, is_won: false, is_lost: false, created_at: "", updated_at: "" },
  { id: "s4", organization_id: "org1", name: "Документы", slug: "documentation", color: "#ec4899", position: 3, is_default: false, is_won: false, is_lost: false, created_at: "", updated_at: "" },
  { id: "s5", organization_id: "org1", name: "В пути", slug: "in_transit", color: "#f59e0b", position: 4, is_default: false, is_won: false, is_lost: false, created_at: "", updated_at: "" },
  { id: "s6", organization_id: "org1", name: "Растаможка", slug: "customs", color: "#f97316", position: 5, is_default: false, is_won: false, is_lost: false, created_at: "", updated_at: "" },
  { id: "s7", organization_id: "org1", name: "Доставлен", slug: "delivered", color: "#22c55e", position: 6, is_default: false, is_won: false, is_lost: false, created_at: "", updated_at: "" },
  { id: "s8", organization_id: "org1", name: "Закрыт", slug: "won", color: "#10b981", position: 7, is_default: false, is_won: true, is_lost: false, created_at: "", updated_at: "" },
];

// Mock deals
const mockDeals: DealWithRelations[] = [
  {
    id: "d1", organization_id: "org1", lead_id: null, contact_id: null, company_id: null, stage_id: "s1",
    title: "Электроника из Шэньчжэня", deal_number: "D-00154", amount: 2500000, currency: "KZT",
    probability: 60, transport_type: "auto", origin_city: "Шэньчжэнь", destination_city: "Астана",
    assigned_to: null, expected_close_date: "2026-09-15", actual_close_date: null, won: null,
    lost_reason: null, notes: null, tags: ["электроника"], position: 0, deleted_at: null,
    created_at: "2026-08-05T10:00:00Z", updated_at: "2026-08-05T10:00:00Z",
    stage: mockStages[0], contact: null, company: null,
    assignee: { id: "u1", organization_id: "org1", first_name: "Айдар", last_name: "К.", avatar_url: null, phone: null, role: "manager", is_active: true, last_seen_at: null, settings: {}, created_at: "", updated_at: "" },
  },
  {
    id: "d2", organization_id: "org1", lead_id: null, contact_id: null, company_id: null, stage_id: "s1",
    title: "Текстиль из Стамбула", deal_number: "D-00155", amount: 850000, currency: "KZT",
    probability: 40, transport_type: "air", origin_city: "Стамбул", destination_city: "Алматы",
    assigned_to: null, expected_close_date: "2026-08-25", actual_close_date: null, won: null,
    lost_reason: null, notes: null, tags: ["текстиль"], position: 1, deleted_at: null,
    created_at: "2026-08-06T14:00:00Z", updated_at: "2026-08-06T14:00:00Z",
    stage: mockStages[0], contact: null, company: null,
    assignee: { id: "u2", organization_id: "org1", first_name: "Динара", last_name: "С.", avatar_url: null, phone: null, role: "manager", is_active: true, last_seen_at: null, settings: {}, created_at: "", updated_at: "" },
  },
  {
    id: "d3", organization_id: "org1", lead_id: null, contact_id: null, company_id: null, stage_id: "s2",
    title: "Запчасти из Дубая", deal_number: "D-00152", amount: 1200000, currency: "KZT",
    probability: 70, transport_type: "air", origin_city: "Дубай", destination_city: "Астана",
    assigned_to: null, expected_close_date: "2026-09-01", actual_close_date: null, won: null,
    lost_reason: null, notes: null, tags: ["запчасти"], position: 0, deleted_at: null,
    created_at: "2026-08-04T09:00:00Z", updated_at: "2026-08-04T09:00:00Z",
    stage: mockStages[1], contact: null, company: null,
    assignee: { id: "u1", organization_id: "org1", first_name: "Айдар", last_name: "К.", avatar_url: null, phone: null, role: "manager", is_active: true, last_seen_at: null, settings: {}, created_at: "", updated_at: "" },
  },
  {
    id: "d4", organization_id: "org1", lead_id: null, contact_id: null, company_id: null, stage_id: "s2",
    title: "Стройматериалы из Москвы", deal_number: "D-00151", amount: 3400000, currency: "KZT",
    probability: 55, transport_type: "rail", origin_city: "Москва", destination_city: "Астана",
    assigned_to: null, expected_close_date: "2026-09-10", actual_close_date: null, won: null,
    lost_reason: null, notes: null, tags: ["стройматериалы"], position: 1, deleted_at: null,
    created_at: "2026-08-03T11:00:00Z", updated_at: "2026-08-03T11:00:00Z",
    stage: mockStages[1], contact: null, company: null,
    assignee: { id: "u3", organization_id: "org1", first_name: "Марат", last_name: "Б.", avatar_url: null, phone: null, role: "logistician", is_active: true, last_seen_at: null, settings: {}, created_at: "", updated_at: "" },
  },
  {
    id: "d5", organization_id: "org1", lead_id: null, contact_id: null, company_id: null, stage_id: "s3",
    title: "Оборудование из Пекина", deal_number: "D-00149", amount: 5600000, currency: "KZT",
    probability: 80, transport_type: "auto", origin_city: "Пекин", destination_city: "Астана",
    assigned_to: null, expected_close_date: "2026-08-20", actual_close_date: null, won: null,
    lost_reason: null, notes: null, tags: ["оборудование"], position: 0, deleted_at: null,
    created_at: "2026-08-01T08:00:00Z", updated_at: "2026-08-01T08:00:00Z",
    stage: mockStages[2], contact: null, company: null,
    assignee: { id: "u1", organization_id: "org1", first_name: "Айдар", last_name: "К.", avatar_url: null, phone: null, role: "manager", is_active: true, last_seen_at: null, settings: {}, created_at: "", updated_at: "" },
  },
  {
    id: "d6", organization_id: "org1", lead_id: null, contact_id: null, company_id: null, stage_id: "s5",
    title: "Пищевые продукты из Турции", deal_number: "D-00148", amount: 1800000, currency: "KZT",
    probability: 90, transport_type: "auto", origin_city: "Мерсин", destination_city: "Алматы",
    assigned_to: null, expected_close_date: "2026-08-18", actual_close_date: null, won: null,
    lost_reason: null, notes: null, tags: ["пищевые"], position: 0, deleted_at: null,
    created_at: "2026-07-28T10:00:00Z", updated_at: "2026-07-28T10:00:00Z",
    stage: mockStages[4], contact: null, company: null,
    assignee: { id: "u2", organization_id: "org1", first_name: "Динара", last_name: "С.", avatar_url: null, phone: null, role: "manager", is_active: true, last_seen_at: null, settings: {}, created_at: "", updated_at: "" },
  },
  {
    id: "d7", organization_id: "org1", lead_id: null, contact_id: null, company_id: null, stage_id: "s6",
    title: "Химическое сырьё из Китая", deal_number: "D-00146", amount: 4200000, currency: "KZT",
    probability: 95, transport_type: "rail", origin_city: "Урумчи", destination_city: "Астана",
    assigned_to: null, expected_close_date: "2026-08-12", actual_close_date: null, won: null,
    lost_reason: null, notes: null, tags: ["химия", "спецгруз"], position: 0, deleted_at: null,
    created_at: "2026-07-25T09:00:00Z", updated_at: "2026-07-25T09:00:00Z",
    stage: mockStages[5], contact: null, company: null,
    assignee: { id: "u3", organization_id: "org1", first_name: "Марат", last_name: "Б.", avatar_url: null, phone: null, role: "logistician", is_active: true, last_seen_at: null, settings: {}, created_at: "", updated_at: "" },
  },
];

export default function DealsPage() {
  const [deals, setDeals] = useState<DealWithRelations[]>(mockDeals);
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor)
  );

  const activeDeal = activeId ? deals.find((d) => d.id === activeId) : null;

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeDeal = deals.find((d) => d.id === activeId);
    if (!activeDeal) return;

    // Check if dropped over a stage column
    const overStage = mockStages.find((s) => s.id === overId);
    if (overStage && activeDeal.stage_id !== overStage.id) {
      setDeals((prev) =>
        prev.map((d) =>
          d.id === activeId
            ? { ...d, stage_id: overStage.id, stage: overStage }
            : d
        )
      );
      return;
    }

    // Check if dropped over another deal
    const overDeal = deals.find((d) => d.id === overId);
    if (overDeal && activeDeal.stage_id !== overDeal.stage_id) {
      setDeals((prev) =>
        prev.map((d) =>
          d.id === activeId
            ? { ...d, stage_id: overDeal.stage_id, stage: overDeal.stage }
            : d
        )
      );
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Сделки</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {deals.length} сделок на сумму{" "}
            {new Intl.NumberFormat("ru-RU").format(
              deals.reduce((sum, d) => sum + d.amount, 0)
            )}{" "}
            ₸
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4 mr-1.5" />
            Фильтры
          </Button>
          <Button size="sm">
            <Plus className="h-4 w-4 mr-1.5" />
            Новая сделка
          </Button>
        </div>
      </div>

      {/* Kanban board */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 overflow-x-auto pb-4 -mx-6 px-6">
          {mockStages.map((stage) => {
            const stageDeals = deals.filter((d) => d.stage_id === stage.id);
            const totalAmount = stageDeals.reduce(
              (sum, d) => sum + d.amount,
              0
            );

            return (
              <KanbanColumn
                key={stage.id}
                stage={stage}
                deals={stageDeals}
                totalAmount={totalAmount}
              />
            );
          })}
        </div>

        <DragOverlay>
          {activeDeal && <KanbanCard deal={activeDeal} isOverlay />}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
