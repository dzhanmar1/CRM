"use client";

import React, { useState } from "react";
import { Plus, Search, FileText, Download, Eye, MoreHorizontal, Upload, CheckCircle2, Clock, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { DOCUMENT_TYPE_LABELS } from "@/lib/constants";
import type { DocumentType, DocumentStatus } from "@/types/database";

const statusConfig: Record<DocumentStatus, { label: string; color: string; icon: React.ReactNode }> = {
  draft: { label: "Черновик", color: "text-slate-400 bg-slate-500/10", icon: <Clock className="h-3 w-3" /> },
  pending: { label: "На проверке", color: "text-amber-400 bg-amber-500/10", icon: <AlertTriangle className="h-3 w-3" /> },
  approved: { label: "Утверждён", color: "text-emerald-400 bg-emerald-500/10", icon: <CheckCircle2 className="h-3 w-3" /> },
  rejected: { label: "Отклонён", color: "text-red-400 bg-red-500/10", icon: <AlertTriangle className="h-3 w-3" /> },
};

const mockDocuments = [
  { id: "doc1", name: "Инвойс №INV-2026-087", type: "invoice" as DocumentType, status: "approved" as DocumentStatus, shipment: "SH-000312", deal: "D-00154", file_name: "invoice_087.pdf", file_size: 245000, uploaded_by: "Айдар К.", created_at: "2026-08-05T10:00:00Z" },
  { id: "doc2", name: "CMR — Шэньчжэнь-Хоргос", type: "cmr" as DocumentType, status: "approved" as DocumentStatus, shipment: "SH-000312", deal: "D-00154", file_name: "cmr_312.pdf", file_size: 180000, uploaded_by: "Марат Б.", created_at: "2026-08-04T14:00:00Z" },
  { id: "doc3", name: "Таможенная декларация KZ", type: "customs_declaration" as DocumentType, status: "pending" as DocumentStatus, shipment: "SH-000312", deal: "D-00154", file_name: "customs_decl_312.pdf", file_size: 320000, uploaded_by: "Динара С.", created_at: "2026-08-06T09:00:00Z" },
  { id: "doc4", name: "Договор перевозки", type: "contract" as DocumentType, status: "approved" as DocumentStatus, shipment: "SH-000310", deal: "D-00152", file_name: "contract_152.pdf", file_size: 450000, uploaded_by: "Айдар К.", created_at: "2026-08-03T11:00:00Z" },
  { id: "doc5", name: "Сертификат соответствия", type: "certificate" as DocumentType, status: "draft" as DocumentStatus, shipment: "SH-000307", deal: "D-00146", file_name: "certificate_146.pdf", file_size: 150000, uploaded_by: "Марат Б.", created_at: "2026-08-07T15:00:00Z" },
  { id: "doc6", name: "Страховой полис", type: "insurance" as DocumentType, status: "approved" as DocumentStatus, shipment: "SH-000311", deal: "D-00155", file_name: "insurance_155.pdf", file_size: 280000, uploaded_by: "Динара С.", created_at: "2026-08-02T08:00:00Z" },
];

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function DocumentsPage() {
  const [search, setSearch] = useState("");
  const filtered = mockDocuments.filter((d) => search === "" || d.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Документы</h1>
          <p className="text-sm text-muted-foreground mt-1">{filtered.length} документов</p>
        </div>
        <Button size="sm"><Upload className="h-4 w-4 mr-1.5" />Загрузить</Button>
      </div>
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Поиск документов..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
      </div>
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Документ</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Тип</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Груз / Сделка</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Статус</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Размер</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Загружен</th>
                <th className="w-20"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((doc) => (
                <tr key={doc.id} className="border-b border-border/50 hover:bg-accent/30 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-primary flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium">{doc.name}</p>
                        <p className="text-[11px] text-muted-foreground">{doc.file_name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4"><span className="text-xs text-muted-foreground">{DOCUMENT_TYPE_LABELS[doc.type]}</span></td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1.5">
                      <Badge variant="outline" className="text-[10px] py-0">{doc.shipment}</Badge>
                      <Badge variant="outline" className="text-[10px] py-0">{doc.deal}</Badge>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${statusConfig[doc.status].color}`}>
                      {statusConfig[doc.status].icon}{statusConfig[doc.status].label}
                    </span>
                  </td>
                  <td className="py-3 px-4"><span className="text-xs text-muted-foreground">{formatFileSize(doc.file_size)}</span></td>
                  <td className="py-3 px-4">
                    <div>
                      <p className="text-xs">{doc.uploaded_by}</p>
                      <p className="text-[11px] text-muted-foreground">{formatDate(doc.created_at)}</p>
                    </div>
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
