"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Building2, User, Bell, Lock, Globe } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold">Настройки</h1>
        <p className="text-sm text-muted-foreground mt-1">Управление аккаунтом и параметрами системы</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Settings Navigation */}
        <div className="space-y-1">
          <button className="flex w-full items-center gap-2 rounded-lg bg-primary/10 px-3 py-2 text-sm font-medium text-primary transition-colors">
            <Building2 className="h-4 w-4" />Организация
          </button>
          <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground transition-colors">
            <User className="h-4 w-4" />Профиль
          </button>
          <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground transition-colors">
            <Bell className="h-4 w-4" />Уведомления
          </button>
          <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground transition-colors">
            <Lock className="h-4 w-4" />Безопасность
          </button>
        </div>

        {/* Settings Content */}
        <div className="md:col-span-3 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Профиль организации</CardTitle>
              <CardDescription>Основная информация о вашей компании в системе</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Название компании</label>
                <Input defaultValue="Inter Power Logistics" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">БИН / ИНН</label>
                  <Input defaultValue="123456789012" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Рабочая валюта</label>
                  <Input defaultValue="KZT" disabled />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Юридический адрес</label>
                <Input defaultValue="Казахстан, г. Астана, пр. Мангилик Ел, 55" />
              </div>
              <Button>Сохранить изменения</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Региональные настройки</CardTitle>
              <CardDescription>Часовой пояс и языковые параметры</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Язык интерфейса</label>
                  <select className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <option value="ru">Русский</option>
                    <option value="en">English</option>
                    <option value="kk">Қазақша</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Часовой пояс</label>
                  <select className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <option value="Asia/Almaty">Asia/Almaty (UTC+5)</option>
                    <option value="Europe/Moscow">Europe/Moscow (UTC+3)</option>
                  </select>
                </div>
              </div>
              <Button variant="outline">Обновить настройки</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
