"use client";

import React, { useState } from "react";
import { Plus, Search, Building2, Globe, Phone, Mail, MoreHorizontal, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";

const mockCompanies = [
  { id: "co1", name: "ТОО «КазТранс»", industry: "Логистика", city: "Астана", country: "KZ", phone: "+7 7172 00 00 00", email: "info@kaztrans.kz", website: "kaztrans.kz", deals: 5, revenue: 8500000, contacts: 3 },
  { id: "co2", name: "Shenzhen Electronics Co.", industry: "Электроника", city: "Шэньчжэнь", country: "CN", phone: "+86 755 0000 0000", email: "sales@szelectronics.cn", website: "szelectronics.cn", deals: 8, revenue: 15200000, contacts: 2 },
  { id: "co3", name: "Istanbul Textiles", industry: "Текстиль", city: "Стамбул", country: "TR", phone: "+90 212 000 00 00", email: "info@istanbultextiles.com", website: "istanbultextiles.com", deals: 3, revenue: 3100000, contacts: 1 },
  { id: "co4", name: "ООО «МосТранс»", industry: "Перевозки", city: "Москва", country: "RU", phone: "+7 495 000 00 00", email: "info@mostrans.ru", website: "mostrans.ru", deals: 4, revenue: 5600000, contacts: 2 },
  { id: "co5", name: "ТОО «СтройИмпорт»", industry: "Строительство", city: "Астана", country: "KZ", phone: "+7 7172 00 00 01", email: "info@stroyimport.kz", website: "stroyimport.kz", deals: 12, revenue: 24500000, contacts: 4 },
  { id: "co6", name: "Dubai Auto Parts LLC", industry: "Автозапчасти", city: "Дубай", country: "AE", phone: "+971 4 000 0000", email: "sales@dubaiauto.ae", website: "dubaiauto.ae", deals: 6, revenue: 9800000, contacts: 2 },
];

const countryFlags: Record<string, string> = {
  KZ: "🇰🇿", CN: "🇨🇳", TR: "🇹🇷", RU: "🇷🇺", AE: "🇦🇪", DE: "🇩🇪", IN: "🇮🇳",
};

export default function CompaniesPage() {
  const [search, setSearch] = useState("");

  const filtered = mockCompanies.filter(
    (c) => search === "" || c.name.toLowerCase().includes(search.toLowerCase()) || c.industry?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Компании</h1>
          <p className="text-sm text-muted-foreground mt-1">{filtered.length} компаний</p>
        </div>
        <Button size="sm">
          <Plus className="h-4 w-4 mr-1.5" />
          Новая компания
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Поиск по названию, отрасли..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Компания</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Отрасль</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Город</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Контакты</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Сделки</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Доход</th>
                <th className="w-10"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((company) => (
                <tr key={company.id} className="border-b border-border/50 hover:bg-accent/30 transition-colors cursor-pointer">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                        <Building2 className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{company.name}</p>
                        {company.website && (
                          <p className="text-xs text-muted-foreground">{company.website}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4"><span className="text-sm text-muted-foreground">{company.industry}</span></td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1.5">
                      <span>{countryFlags[company.country] || "🏳️"}</span>
                      <span className="text-sm">{company.city}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4"><Badge variant="outline" className="text-[10px]">{company.contacts} чел.</Badge></td>
                  <td className="py-3 px-4"><span className="text-sm font-medium">{company.deals}</span></td>
                  <td className="py-3 px-4"><span className="text-sm font-medium text-emerald-400">{formatCurrency(company.revenue, "KZT")}</span></td>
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
