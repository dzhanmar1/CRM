"use client";

import React, { useState } from "react";
import { Plus, Search, FileText, Download, Eye, MoreHorizontal, ArrowUpRight, ArrowDownRight, DollarSign, CheckCircle2, AlertTriangle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";

const mockInvoices = [
  { id: "inv1", invoice_number: "INV-2026-0087", deal: "D-00154", company: "ТОО «КазТранс»", amount: 2500000, currency: "KZT", status: "paid", issue_date: "2026-08-01", due_date: "2026-08-15" },
  { id: "inv2", invoice_number: "INV-2026-0088", deal: "D-00155", company: "Istanbul Textiles", amount: 3200, currency: "USD", status: "sent", issue_date: "2026-08-05", due_date: "2026-08-12" },
  { id: "inv3", invoice_number: "INV-2026-0089", deal: "D-00152", company: "Dubai Auto Parts LLC", amount: 4500, currency: "USD", status: "overdue", issue_date: "2026-07-20", due_date: "2026-08-01" },
  { id: "inv4", invoice_number: "INV-2026-0090", deal: "D-00151", company: "ООО «МосТранс»", amount: 850000, currency: "RUB", status: "draft", issue_date: "2026-08-07", due_date: "2026-08-21" },
  { id: "inv5", invoice_number: "INV-2026-0091", deal: "D-00148", company: "Shenzhen Electronics Co.", amount: 56000, currency: "CNY", status: "paid", issue_date: "2026-07-15", due_date: "2026-07-30" },
];

const statusConfig: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  draft: { label: "Черновик", color: "text-slate-400 bg-slate-500/10", icon: <FileText className="h-3 w-3" /> },
  sent: { label: "Отправлен", color: "text-blue-400 bg-blue-500/10", icon: <Clock className="h-3 w-3" /> },
  paid: { label: "Оплачен", color: "text-emerald-400 bg-emerald-500/10", icon: <CheckCircle2 className="h-3 w-3" /> },
  overdue: { label: "Просрочен", color: "text-red-400 bg-red-500/10", icon: <AlertTriangle className="h-3 w-3" /> },
  cancelled: { label: "Отменён", color: "text-slate-400 bg-slate-500/10", icon: <AlertTriangle className="h-3 w-3" /> },
};

export default function InvoicesPage() {
  const [search, setSearch] = useState("");
  const filtered = mockInvoices.filter((inv) => search === "" || inv.invoice_number.toLowerCase().includes(search.toLowerCase()) || inv.company.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Счета и оплаты</h1>
          <p className="text-sm text-muted-foreground mt-1">Финансовый учёт</p>
        </div>
        <Button size="sm"><Plus className="h-4 w-4 mr-1.5" />Выставить счёт</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-emerald-500/5 border-emerald-500/20">
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground mb-1">Получено (Август)</p>
            <p className="text-2xl font-bold text-emerald-400">12 450 000 ₸</p>
          </CardContent>
        </Card>
        <Card className="bg-blue-500/5 border-blue-500/20">
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground mb-1">Ожидается</p>
            <p className="text-2xl font-bold text-blue-400">4 800 000 ₸</p>
          </CardContent>
        </Card>
        <Card className="bg-red-500/5 border-red-500/20">
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground mb-1">Просрочено</p>
            <p className="text-2xl font-bold text-red-400">1 250 000 ₸</p>
          </CardContent>
        </Card>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Поиск счетов..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Номер счёта</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Клиент / Сделка</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Сумма</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Статус</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Выставлен</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Оплатить до</th>
                <th className="w-20"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((inv) => (
                <tr key={inv.id} className="border-b border-border/50 hover:bg-accent/30 transition-colors">
                  <td className="py-3 px-4">
                    <span className="text-sm font-mono font-medium">{inv.invoice_number}</span>
                  </td>
                  <td className="py-3 px-4">
                    <div>
                      <p className="text-sm font-medium">{inv.company}</p>
                      <p className="text-[11px] text-muted-foreground">{inv.deal}</p>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-sm font-semibold">{formatCurrency(inv.amount, inv.currency)}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${statusConfig[inv.status].color}`}>
                      {statusConfig[inv.status].icon}{statusConfig[inv.status].label}
                    </span>
                  </td>
                  <td className="py-3 px-4"><span className="text-sm text-muted-foreground">{formatDate(inv.issue_date)}</span></td>
                  <td className="py-3 px-4">
                    <span className={`text-sm ${inv.status === 'overdue' ? 'text-red-400 font-medium' : 'text-muted-foreground'}`}>
                      {formatDate(inv.due_date)}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1">
                      <button className="rounded-md p-1.5 text-muted-foreground hover:bg-accent transition-colors" title="Просмотр"><Eye className="h-3.5 w-3.5" /></button>
                      <button className="rounded-md p-1.5 text-muted-foreground hover:bg-accent transition-colors" title="Скачать"><Download className="h-3.5 w-3.5" /></button>
                    </div>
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
