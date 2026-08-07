"use client";

import React, { useState } from "react";
import { Plus, Search, Truck, Plane, TrainFront, Ship, MapPin, Package, Clock, CheckCircle2, AlertTriangle, MoreHorizontal, Weight, Box } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatCurrency, formatDate } from "@/lib/utils";
import { SHIPMENT_STATUS_LABELS, SHIPMENT_STATUS_COLORS, TRANSPORT_TYPE_LABELS } from "@/lib/constants";
import type { ShipmentStatus, TransportType } from "@/types/database";

const mockShipments = [
  { id: "sh1", shipment_number: "SH-000312", cargo: "Электроника, 500 шт", transport_type: "auto" as TransportType, origin: "Шэньчжэнь", destination: "Астана", weight: 2500, volume: 15, status: "at_customs" as ShipmentStatus, carrier: "SinoTrans", deal: "D-00154", cost_client: 2500000, cost_carrier: 1800000, manager: "Айдар К.", pickup_date: "2026-07-25", estimated_delivery: "2026-08-15" },
  { id: "sh2", shipment_number: "SH-000311", cargo: "Текстиль, ткани", transport_type: "air" as TransportType, origin: "Стамбул", destination: "Алматы", weight: 800, volume: 6, status: "in_transit" as ShipmentStatus, carrier: "Turkish Cargo", deal: "D-00155", cost_client: 850000, cost_carrier: 580000, manager: "Динара С.", pickup_date: "2026-08-03", estimated_delivery: "2026-08-10" },
  { id: "sh3", shipment_number: "SH-000310", cargo: "Запчасти Bosch", transport_type: "air" as TransportType, origin: "Дубай", destination: "Астана", weight: 1200, volume: 8, status: "picked_up" as ShipmentStatus, carrier: "Emirates SkyCargo", deal: "D-00152", cost_client: 1200000, cost_carrier: 850000, manager: "Айдар К.", pickup_date: "2026-08-06", estimated_delivery: "2026-08-12" },
  { id: "sh4", shipment_number: "SH-000309", cargo: "Стройматериалы", transport_type: "rail" as TransportType, origin: "Москва", destination: "Астана", weight: 15000, volume: 60, status: "in_transit" as ShipmentStatus, carrier: "РЖД Логистика", deal: "D-00151", cost_client: 3400000, cost_carrier: 2500000, manager: "Марат Б.", pickup_date: "2026-08-01", estimated_delivery: "2026-08-14" },
  { id: "sh5", shipment_number: "SH-000308", cargo: "Пищевые продукты", transport_type: "auto" as TransportType, origin: "Мерсин", destination: "Алматы", weight: 8000, volume: 35, status: "delivered" as ShipmentStatus, carrier: "AnadoluTransport", deal: "D-00148", cost_client: 1800000, cost_carrier: 1200000, manager: "Динара С.", pickup_date: "2026-07-20", estimated_delivery: "2026-08-05" },
  { id: "sh6", shipment_number: "SH-000307", cargo: "Химическое сырьё", transport_type: "rail" as TransportType, origin: "Урумчи", destination: "Астана", weight: 20000, volume: 80, status: "customs_cleared" as ShipmentStatus, carrier: "КТЖ Экспресс", deal: "D-00146", cost_client: 4200000, cost_carrier: 3100000, manager: "Марат Б.", pickup_date: "2026-07-15", estimated_delivery: "2026-08-10" },
];

const transportIcons: Record<TransportType, React.ReactNode> = {
  auto: <Truck className="h-4 w-4" />,
  air: <Plane className="h-4 w-4" />,
  rail: <TrainFront className="h-4 w-4" />,
  sea: <Ship className="h-4 w-4" />,
  multimodal: <Package className="h-4 w-4" />,
  special: <Package className="h-4 w-4" />,
};

export default function ShipmentsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ShipmentStatus | "all">("all");

  const filtered = mockShipments.filter((s) => {
    const matchesSearch = search === "" || s.shipment_number.toLowerCase().includes(search.toLowerCase()) || s.cargo.toLowerCase().includes(search.toLowerCase()) || s.origin.toLowerCase().includes(search.toLowerCase()) || s.destination.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || s.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Грузы</h1>
          <p className="text-sm text-muted-foreground mt-1">{filtered.length} грузов</p>
        </div>
        <Button size="sm">
          <Plus className="h-4 w-4 mr-1.5" />
          Новый груз
        </Button>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Поиск по номеру, грузу, городу..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <div className="flex items-center gap-1 flex-wrap">
          {([["all", "Все"], ["pending", "Ожидает"], ["picked_up", "Забран"], ["in_transit", "В пути"], ["at_customs", "Таможня"], ["delivered", "Доставлен"]] as const).map(([value, label]) => (
            <button key={value} onClick={() => setStatusFilter(value as ShipmentStatus | "all")} className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${statusFilter === value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground"}`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map((shipment) => {
          const margin = shipment.cost_client - shipment.cost_carrier;
          const marginPercent = ((margin / shipment.cost_client) * 100).toFixed(1);
          return (
            <Card key={shipment.id} className="hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 cursor-pointer">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-muted-foreground">{shipment.shipment_number}</span>
                    <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium" style={{ backgroundColor: `${SHIPMENT_STATUS_COLORS[shipment.status]}20`, color: SHIPMENT_STATUS_COLORS[shipment.status] }}>
                      {SHIPMENT_STATUS_LABELS[shipment.status]}
                    </span>
                  </div>
                  <button className="rounded-md p-1 text-muted-foreground hover:bg-accent transition-colors">
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                </div>

                <p className="text-sm font-medium mb-2">{shipment.cargo}</p>

                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
                  <div className="flex items-center gap-1">{transportIcons[shipment.transport_type]}<span>{TRANSPORT_TYPE_LABELS[shipment.transport_type]}</span></div>
                  <span>•</span>
                  <div className="flex items-center gap-1"><MapPin className="h-3 w-3" /><span>{shipment.origin} → {shipment.destination}</span></div>
                </div>

                <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
                  <div className="flex items-center gap-1"><Weight className="h-3 w-3" /><span>{shipment.weight.toLocaleString("ru-RU")} кг</span></div>
                  <div className="flex items-center gap-1"><Box className="h-3 w-3" /><span>{shipment.volume} м³</span></div>
                  <div className="flex items-center gap-1"><Truck className="h-3 w-3" /><span>{shipment.carrier}</span></div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-border/50">
                  <div className="flex items-center gap-3">
                    <div>
                      <p className="text-[10px] text-muted-foreground">Клиенту</p>
                      <p className="text-sm font-semibold">{formatCurrency(shipment.cost_client, "KZT")}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-muted-foreground">Маржа</p>
                      <p className="text-sm font-semibold text-emerald-400">{formatCurrency(margin, "KZT")} ({marginPercent}%)</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Avatar size="sm">
                      <AvatarFallback>{shipment.manager.split(" ").map(n => n[0]).join("")}</AvatarFallback>
                    </Avatar>
                    <span className="text-xs text-muted-foreground">{shipment.manager}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
