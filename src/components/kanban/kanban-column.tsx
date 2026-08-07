"use client";

import React from "react";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { KanbanCard } from "./kanban-card";
import type { DealWithRelations, PipelineStage } from "@/types/database";

interface KanbanColumnProps {
  stage: PipelineStage;
  deals: DealWithRelations[];
  totalAmount: number;
}

export function KanbanColumn({ stage, deals, totalAmount }: KanbanColumnProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: stage.id,
  });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex w-[300px] flex-shrink-0 flex-col rounded-xl transition-all duration-200",
        isOver && "ring-2 ring-primary/40 bg-primary/5"
      )}
    >
      {/* Column header */}
      <div className="flex items-center gap-2 p-3 pb-2">
        <div
          className="h-2.5 w-2.5 rounded-full flex-shrink-0"
          style={{ backgroundColor: stage.color }}
        />
        <h3 className="text-sm font-semibold truncate">{stage.name}</h3>
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-secondary px-1.5 text-[11px] font-medium text-muted-foreground">
          {deals.length}
        </span>
        <button className="ml-auto rounded-md p-1 text-muted-foreground/50 hover:bg-accent hover:text-foreground transition-colors">
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {/* Total amount */}
      {totalAmount > 0 && (
        <div className="px-3 pb-2">
          <span className="text-xs text-muted-foreground">
            {new Intl.NumberFormat("ru-RU").format(totalAmount)} ₸
          </span>
        </div>
      )}

      {/* Cards */}
      <SortableContext
        items={deals.map((d) => d.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="flex flex-col gap-2 p-2 pt-0 min-h-[100px]">
          {deals.map((deal) => (
            <KanbanCard key={deal.id} deal={deal} />
          ))}
        </div>
      </SortableContext>
    </div>
  );
}
