"use client";

import React, { useState } from "react";
import { Plus, Search, Route as RouteIcon, MapPin, Clock, DollarSign, Truck, Plane, TrainFront, Ship, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TRANSPORT_TYPE_LABELS } from "@/lib/constants";
import type { TransportType } from "@/types/database";

const mockRoutes = [
  { id: "r1", name: "Шэньчжэнь → Астана (авто)", origin: "Шэньчжэнь", destination: "Астана", transport_type: "auto" as TransportType, transit_points: ["Хоргос", "Алматы"], avg_duration: 18, base_rate: 3.5, rate_currency: "USD", rate_unit: "кг", is_active: true, deals_count: 14 },
  { id: "r2", name: "Стамбул → Алматы (авиа)", origin: "Стамбул", destination: "Алматы", transport_type: "air" as TransportType, transit_points: [], avg_duration: 3, base_rate: 8.0, rate_currency: "USD", rate_unit: "кг", is_active: true, deals_count: 9 },
  { id: "r3", name: "Москва → Астана (ЖД)", origin: "Москва", destination: "Астана", transport_type: "rail" as TransportType, transit_points: ["Оренбург"], avg_duration: 7, base_rate: 1.2, rate_currency: "USD", rate_unit: "кг", is_active: true, deals_count: 5 },
  { id: "r4", name: "Дубай → Астана (авиа)", origin: "Дубай", destination: "Астана", transport_type: "air" as TransportType, transit_points: [], avg_duration: 2, base_rate: 9.5, rate_currency: "USD", rate_unit: "кг", is_active: true, deals_count: 6 },
  { id: "r5", name: "Гуанчжоу → Алматы (авто)", origin: "Гуанчжоу", destination: "Алматы", transport_type: "auto" as TransportType, transit_points: ["Хоргос"], avg_duration: 20, base_rate: 3.0, rate_currency: "USD", rate_unit: "кг", is_active: true, deals_count: 7 },
  { id: "r6", name: "Мерсин → Алматы (авто)", origin: "Мерсин", destination: "Алматы", transport_type: "auto" as TransportType, transit_points: ["Тбилиси", "Баку", "Актау"], avg_duration: 14, base_rate: 2.8, rate_currency: "USD", rate_unit: "кг", is_active: true, deals_count: 4 },
  { id: "r7", name: "Урумчи → Астана (ЖД)", origin: "Урумчи", destination: "Астана", transport_type: "rail" as TransportType, transit_points: ["Достык"], avg_duration: 10, base_rate: 1.5, rate_currency: "USD", rate_unit: "кг", is_active: true, deals_count: 3 },
  { id: "r8", name: "Мумбаи → Алматы (авиа)", origin: "Мумбаи", destination: "Алматы", transport_type: "air" as TransportType, transit_points: ["Дубай"], avg_duration: 4, base_rate: 7.0, rate_currency: "USD", rate_unit: "кг", is_active: false, deals_count: 1 },
];

const transportIcons: Record<TransportType, React.ReactNode> = {
  auto: <Truck className="h-4 w-4" />, air: <Plane className="h-4 w-4" />, rail: <TrainFront className="h-4 w-4" />,
  sea: <Ship className="h-4 w-4" />, multimodal: <RouteIcon className="h-4 w-4" />, special: <RouteIcon className="h-4 w-4" />,
};

const transportColors: Record<TransportType, string> = {
  auto: "text-blue-400 bg-blue-500/10", air: "text-violet-400 bg-violet-500/10", rail: "text-amber-400 bg-amber-500/10",
  sea: "text-cyan-400 bg-cyan-500/10", multimodal: "text-emerald-400 bg-emerald-500/10", special: "text-red-400 bg-red-500/10",
};

export default function RoutesPage() {
  const [search, setSearch] = useState("");
  const filtered = mockRoutes.filter((r) => search === "" || r.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Маршруты</h1>
          <p className="text-sm text-muted-foreground mt-1">{filtered.length} маршрутов</p>
        </div>
        <Button size="sm"><Plus className="h-4 w-4 mr-1.5" />Новый маршрут</Button>
      </div>
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Поиск маршрутов..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((route) => (
          <Card key={route.id} className={`hover:border-primary/20 hover:shadow-lg transition-all duration-300 cursor-pointer ${!route.is_active ? "opacity-50" : ""}`}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-3">
                <span className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${transportColors[route.transport_type]}`}>
                  {transportIcons[route.transport_type]}
                  {TRANSPORT_TYPE_LABELS[route.transport_type]}
                </span>
                {!route.is_active && <Badge variant="secondary" className="text-[10px]">Неактивен</Badge>}
              </div>
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="h-4 w-4 text-primary flex-shrink-0" />
                <p className="text-sm font-semibold">{route.origin}</p>
                <span className="text-muted-foreground">→</span>
                <p className="text-sm font-semibold">{route.destination}</p>
              </div>
              {route.transit_points.length > 0 && (
                <p className="text-xs text-muted-foreground mb-3 pl-6">через {route.transit_points.join(", ")}</p>
              )}
              <div className="flex items-center gap-4 text-xs text-muted-foreground pt-3 border-t border-border/50">
                <div className="flex items-center gap-1"><Clock className="h-3 w-3" />{route.avg_duration} дней</div>
                <div className="flex items-center gap-1"><DollarSign className="h-3 w-3" />{route.base_rate} {route.rate_currency}/{route.rate_unit}</div>
                <Badge variant="outline" className="text-[10px] ml-auto">{route.deals_count} сделок</Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
