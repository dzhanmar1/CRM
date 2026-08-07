"use client";

import React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Truck, Plane, TrainFront, Ship, GripVertical,
  MapPin, Calendar, User,
} from "lucide-react";
import { cn, formatCurrency, getInitials } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { DealWithRelations, TransportType } from "@/types/database";

const transportIcons: Record<TransportType, React.ReactNode> = {
  auto: <Truck className="h-3.5 w-3.5" />,
  air: <Plane className="h-3.5 w-3.5" />,
  rail: <TrainFront className="h-3.5 w-3.5" />,
  sea: <Ship className="h-3.5 w-3.5" />,
  multimodal: <Truck className="h-3.5 w-3.5" />,
  special: <Truck className="h-3.5 w-3.5" />,
};

const transportColors: Record<TransportType, string> = {
  auto: "text-blue-400 bg-blue-500/10",
  air: "text-violet-400 bg-violet-500/10",
  rail: "text-amber-400 bg-amber-500/10",
  sea: "text-cyan-400 bg-cyan-500/10",
  multimodal: "text-emerald-400 bg-emerald-500/10",
  special: "text-red-400 bg-red-500/10",
};

interface KanbanCardProps {
  deal: DealWithRelations;
  isOverlay?: boolean;
}

export function KanbanCard({ deal, isOverlay }: KanbanCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: deal.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group rounded-lg border border-border bg-card p-3 shadow-sm transition-all duration-200 hover:border-primary/30 hover:shadow-md cursor-grab active:cursor-grabbing",
        isDragging && "opacity-40",
        isOverlay && "kanban-card-dragging shadow-2xl border-primary/40"
      )}
      {...attributes}
      {...listeners}
    >
      {/* Deal number + transport type */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] font-mono text-muted-foreground">
          {deal.deal_number}
        </span>
        {deal.transport_type && (
          <span
            className={cn(
              "flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium",
              transportColors[deal.transport_type]
            )}
          >
            {transportIcons[deal.transport_type]}
          </span>
        )}
      </div>

      {/* Title */}
      <p className="text-sm font-medium leading-snug mb-2">{deal.title}</p>

      {/* Route */}
      {deal.origin_city && deal.destination_city && (
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-2">
          <MapPin className="h-3 w-3 flex-shrink-0" />
          <span className="truncate">
            {deal.origin_city} → {deal.destination_city}
          </span>
        </div>
      )}

      {/* Bottom: amount + assignee */}
      <div className="flex items-center justify-between mt-3 pt-2 border-t border-border/50">
        <span className="text-sm font-semibold text-primary">
          {formatCurrency(deal.amount, deal.currency)}
        </span>
        {deal.assignee && (
          <div className="flex items-center gap-1.5" title={`${deal.assignee.first_name} ${deal.assignee.last_name}`}>
            <Avatar size="sm">
              <AvatarFallback>
                {getInitials(deal.assignee.first_name, deal.assignee.last_name)}
              </AvatarFallback>
            </Avatar>
          </div>
        )}
      </div>
    </div>
  );
}
