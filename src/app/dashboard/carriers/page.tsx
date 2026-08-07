"use client";

import React, { useState } from "react";
import { Plus, Search, Star, Phone, Mail, Globe, MapPin, MoreHorizontal, Truck, Plane, TrainFront, Ship } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const mockCarriers = [
  { id: "cr1", name: "SinoTrans", types: ["auto", "rail"], countries: ["🇨🇳 Китай", "🇰🇿 Казахстан"], rating: 4.8, total_shipments: 45, phone: "+86 21 0000 0000", email: "logistics@sinotrans.cn", contact_name: "Zhang Wei" },
  { id: "cr2", name: "Turkish Cargo", types: ["air"], countries: ["🇹🇷 Турция", "🇰🇿 Казахстан", "🇦🇪 ОАЭ"], rating: 4.6, total_shipments: 28, phone: "+90 212 000 0000", email: "cargo@thy.com", contact_name: "Мехмет Йылмаз" },
  { id: "cr3", name: "Emirates SkyCargo", types: ["air"], countries: ["🇦🇪 ОАЭ", "🇮🇳 Индия", "🇰🇿 Казахстан"], rating: 4.9, total_shipments: 15, phone: "+971 4 000 0000", email: "cargo@emirates.com", contact_name: "Ahmed Al-Mansoori" },
  { id: "cr4", name: "РЖД Логистика", types: ["rail"], countries: ["🇷🇺 Россия", "🇰🇿 Казахстан"], rating: 4.2, total_shipments: 32, phone: "+7 495 000 0000", email: "logistics@rzd.ru", contact_name: "Иванов П.С." },
  { id: "cr5", name: "КТЖ Экспресс", types: ["rail"], countries: ["🇰🇿 Казахстан", "🇨🇳 Китай", "🇷🇺 Россия"], rating: 4.3, total_shipments: 50, phone: "+7 7172 00 00 00", email: "express@ktj.kz", contact_name: "Бауыржан А." },
  { id: "cr6", name: "AnadoluTransport", types: ["auto"], countries: ["🇹🇷 Турция", "🇬🇪 Грузия", "🇦🇿 Азербайджан", "🇰🇿 Казахстан"], rating: 4.5, total_shipments: 20, phone: "+90 322 000 0000", email: "info@anadolutransport.com", contact_name: "Озгюр Демир" },
];

const typeIcons: Record<string, React.ReactNode> = {
  auto: <Truck className="h-3 w-3" />, air: <Plane className="h-3 w-3" />, rail: <TrainFront className="h-3 w-3" />, sea: <Ship className="h-3 w-3" />,
};
const typeLabels: Record<string, string> = { auto: "Авто", air: "Авиа", rail: "ЖД", sea: "Море" };
const typeColors: Record<string, string> = { auto: "text-blue-400 bg-blue-500/10", air: "text-violet-400 bg-violet-500/10", rail: "text-amber-400 bg-amber-500/10", sea: "text-cyan-400 bg-cyan-500/10" };

export default function CarriersPage() {
  const [search, setSearch] = useState("");
  const filtered = mockCarriers.filter((c) => search === "" || c.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Перевозчики</h1>
          <p className="text-sm text-muted-foreground mt-1">{filtered.length} партнёров</p>
        </div>
        <Button size="sm"><Plus className="h-4 w-4 mr-1.5" />Новый перевозчик</Button>
      </div>
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Поиск перевозчиков..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((carrier) => (
          <Card key={carrier.id} className="hover:border-primary/20 hover:shadow-lg transition-all duration-300 cursor-pointer">
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-sm">{carrier.name}</h3>
                  <p className="text-xs text-muted-foreground">{carrier.contact_name}</p>
                </div>
                <div className="flex items-center gap-1 bg-amber-500/10 rounded-full px-2 py-0.5">
                  <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
                  <span className="text-xs font-semibold text-amber-400">{carrier.rating}</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 mb-3 flex-wrap">
                {carrier.types.map((t) => (
                  <span key={t} className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${typeColors[t]}`}>
                    {typeIcons[t]}{typeLabels[t]}
                  </span>
                ))}
              </div>
              <div className="text-xs text-muted-foreground mb-3 flex flex-wrap gap-1">
                {carrier.countries.map((c) => <span key={c}>{c}</span>)}
              </div>
              <div className="flex items-center gap-3 pt-3 border-t border-border/50">
                {carrier.phone && <a href={`tel:${carrier.phone}`} className="rounded-full p-1.5 bg-secondary hover:bg-accent transition-colors"><Phone className="h-3 w-3 text-muted-foreground" /></a>}
                {carrier.email && <a href={`mailto:${carrier.email}`} className="rounded-full p-1.5 bg-secondary hover:bg-accent transition-colors"><Mail className="h-3 w-3 text-muted-foreground" /></a>}
                <Badge variant="outline" className="text-[10px] ml-auto">{carrier.total_shipments} перевозок</Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
