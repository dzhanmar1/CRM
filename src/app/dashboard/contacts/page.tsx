"use client";

import React, { useState } from "react";
import { Plus, Search, Phone, Mail, MessageCircle, MoreHorizontal, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { getInitials, formatRelativeTime } from "@/lib/utils";

const mockContacts = [
  { id: "c1", first_name: "Серик", last_name: "Нурланов", position: "Директор по логистике", company: "ТОО «КазТранс»", email: "serik@kaztrans.kz", phone: "+7 701 234 5678", whatsapp: "+7 701 234 5678", tags: ["VIP"], deals_count: 5, created_at: "2026-07-15T10:00:00Z" },
  { id: "c2", first_name: "Ли", last_name: "Вэй", position: "Export Manager", company: "Shenzhen Electronics Co.", email: "li.wei@szelectronics.cn", phone: "+86 138 0000 1234", whatsapp: null, tags: ["Китай", "электроника"], deals_count: 8, created_at: "2026-06-20T08:00:00Z" },
  { id: "c3", first_name: "Ахмет", last_name: "Озтюрк", position: "Менеджер по продажам", company: "Istanbul Textiles", email: "ahmet@istanbultextiles.com", phone: "+90 532 000 1234", whatsapp: "+90 532 000 1234", tags: ["Турция", "текстиль"], deals_count: 3, created_at: "2026-07-01T14:00:00Z" },
  { id: "c4", first_name: "Анна", last_name: "Петрова", position: "Логист", company: "ООО «МосТранс»", email: "anna.p@mostrans.ru", phone: "+7 495 000 1234", whatsapp: null, tags: ["Россия"], deals_count: 4, created_at: "2026-07-10T11:00:00Z" },
  { id: "c5", first_name: "Дмитрий", last_name: "Ким", position: "Генеральный директор", company: "ТОО «СтройИмпорт»", email: "d.kim@stroyimport.kz", phone: "+7 702 000 5678", whatsapp: "+7 702 000 5678", tags: ["VIP", "стройматериалы"], deals_count: 12, created_at: "2026-05-15T09:00:00Z" },
  { id: "c6", first_name: "Фатима", last_name: "Аль-Рашид", position: "Procurement Director", company: "Dubai Auto Parts LLC", email: "fatima@dubaiauto.ae", phone: "+971 50 000 1234", whatsapp: "+971 50 000 1234", tags: ["ОАЭ", "запчасти"], deals_count: 6, created_at: "2026-06-10T12:00:00Z" },
];

export default function ContactsPage() {
  const [search, setSearch] = useState("");

  const filteredContacts = mockContacts.filter(
    (c) =>
      search === "" ||
      `${c.first_name} ${c.last_name}`.toLowerCase().includes(search.toLowerCase()) ||
      c.company?.toLowerCase().includes(search.toLowerCase()) ||
      c.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Контакты</h1>
          <p className="text-sm text-muted-foreground mt-1">{filteredContacts.length} контактов</p>
        </div>
        <Button size="sm">
          <Plus className="h-4 w-4 mr-1.5" />
          Новый контакт
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Поиск по имени, компании, email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredContacts.map((contact) => (
          <Card
            key={contact.id}
            className="p-4 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 cursor-pointer"
          >
            <div className="flex items-start gap-3">
              <Avatar size="lg">
                <AvatarFallback>{getInitials(contact.first_name, contact.last_name)}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-sm">{contact.first_name} {contact.last_name}</h3>
                    <p className="text-xs text-muted-foreground">{contact.position}</p>
                  </div>
                  <button className="rounded-md p-1 text-muted-foreground hover:bg-accent transition-colors">
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                </div>

                {contact.company && (
                  <div className="flex items-center gap-1.5 mt-2 text-xs text-muted-foreground">
                    <Building2 className="h-3 w-3" />
                    <span>{contact.company}</span>
                  </div>
                )}

                <div className="flex items-center gap-3 mt-3">
                  {contact.phone && (
                    <a href={`tel:${contact.phone}`} className="rounded-full p-1.5 bg-secondary hover:bg-accent transition-colors" title={contact.phone}>
                      <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                    </a>
                  )}
                  {contact.email && (
                    <a href={`mailto:${contact.email}`} className="rounded-full p-1.5 bg-secondary hover:bg-accent transition-colors" title={contact.email}>
                      <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                    </a>
                  )}
                  {contact.whatsapp && (
                    <a href={`https://wa.me/${contact.whatsapp.replace(/\s/g, '')}`} className="rounded-full p-1.5 bg-secondary hover:bg-accent transition-colors" title="WhatsApp">
                      <MessageCircle className="h-3.5 w-3.5 text-emerald-400" />
                    </a>
                  )}
                </div>

                <div className="flex items-center gap-2 mt-3 flex-wrap">
                  <Badge variant="outline" className="text-[10px] py-0">
                    {contact.deals_count} сделок
                  </Badge>
                  {contact.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-[10px] py-0">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
