"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ChartColumn,
  ClipboardList,
  ExternalLink,
  Info,
  Settings2,
  ShieldAlert,
} from "lucide-react";
import { AdminAnalytics } from "@/components/admin/admin-analytics";
import { AdminMenu } from "@/components/admin/admin-menu";
import { AdminOrders } from "@/components/admin/admin-orders";
import { useOrdersStore } from "@/store/orders-store";
import { cn } from "@/lib/utils";

type TabId = "orders" | "menu" | "analytics";

const TABS: { id: TabId; label: string; icon: typeof ClipboardList }[] = [
  { id: "orders", label: "Заказы", icon: ClipboardList },
  { id: "menu", label: "Меню и цены", icon: Settings2 },
  { id: "analytics", label: "Аналитика", icon: ChartColumn },
];

export function AdminClient() {
  const hydrated = useOrdersStore((state) => state.hydrated);
  const orders = useOrdersStore((state) => state.orders);
  const overrides = useOrdersStore((state) => state.overrides);
  const [tab, setTab] = useState<TabId>("orders");

  const newCount = orders.filter((order) => order.status === "new").length;
  const overrideCount = Object.keys(overrides).length;

  if (!hydrated) {
    return (
      <div className="wrap pt-9 md:pt-12" aria-busy="true" aria-label="Загружаем панель кондитера">
        <div className="skeleton h-4 w-32 rounded-full" />
        <div className="skeleton mt-4 h-12 w-[55%] max-w-lg rounded-2xl" />
        <div className="skeleton mt-4 h-4 w-[70%] max-w-xl rounded-full" />
        <div className="mt-8 flex gap-2">
          <div className="skeleton h-11 w-28 rounded-full" />
          <div className="skeleton h-11 w-36 rounded-full" />
          <div className="skeleton h-11 w-32 rounded-full" />
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="skeleton h-[172px] rounded-[24px]" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="relative pb-20">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-36 top-0 size-[440px] rounded-full bg-[radial-gradient(circle,rgba(213,176,106,0.2),transparent_65%)]" />
        <div className="absolute -right-32 top-[30%] size-[440px] rounded-full bg-[radial-gradient(circle,rgba(163,44,78,0.07),transparent_65%)]" />
      </div>

      <div className="wrap pt-8 md:pt-11">
        {/* Заголовок */}
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <p className="eyebrow">Панель кондитера</p>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ecd6ab] bg-[#fbf1de] px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#7a5a24]">
                <span className="size-1.5 rounded-full bg-[#d79a2b]" />
                Демо-режим
              </span>
            </div>
            <h1 className="mt-3 font-display text-[36px] leading-[1.04] tracking-[-0.02em] text-cocoa sm:text-[46px]">
              Заказы, меню и аналитика
            </h1>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-cocoa-soft">
              Подтверждайте заказы, ведите их по этапам, меняйте цены и наличие позиций.
              Изменения сразу отражаются на сайте — в конструкторе, каталоге и на главной.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex h-11 w-fit shrink-0 items-center gap-2 rounded-full border border-cocoa/15 bg-paper/70 px-4 text-[13px] font-semibold text-cocoa-soft transition-colors hover:border-cocoa/35 hover:text-cocoa"
          >
            Открыть сайт
            <ExternalLink className="size-4" />
          </Link>
        </div>

        {/* Уведомление о локальных данных */}
        <div className="mt-6 flex items-start gap-3 rounded-[22px] border border-cocoa/10 bg-paper/80 px-4 py-3.5 text-[12.5px] leading-relaxed text-cocoa-soft sm:items-center">
          <Info className="mt-0.5 size-4 shrink-0 text-berry sm:mt-0" />
          <p>
            Это демонстрационная панель: заказы, статусы и настройки меню хранятся только в вашем
            браузере (localStorage) и не отправляются на сервер. В новой вкладке или на другом
            устройстве вы увидите другие демо-данные.
          </p>
        </div>

        {/* Вкладки */}
        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label="Разделы панели"
            className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto rounded-full border border-cocoa/10 bg-paper/80 p-1.5 shadow-soft backdrop-blur sm:mx-0 sm:w-fit"
          >
            {TABS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              const badge =
                item.id === "orders" ? newCount : item.id === "menu" ? overrideCount : 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(item.id)}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-[13.5px] font-semibold transition-all duration-200 active:scale-[0.97] sm:px-5",
                    active
                      ? "bg-cocoa text-paper shadow-[0_12px_24px_-16px_rgba(36,21,18,0.8)]"
                      : "text-cocoa-soft hover:bg-sand/70 hover:text-cocoa",
                  )}
                >
                  <Icon className="size-4" />
                  {item.label}
                  {badge > 0 && (
                    <span
                      className={cn(
                        "grid min-w-5 place-items-center rounded-full px-1.5 text-[10.5px] font-bold leading-5 tabular-nums",
                        active ? "bg-gold text-cocoa" : "bg-berry/12 text-berry",
                      )}
                    >
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <p className="hidden items-center gap-2 text-[12px] text-cocoa-mute sm:flex">
            <ShieldAlert className="size-3.5" />
            Данные не покидают этот браузер
          </p>
        </div>

        {/* Содержимое вкладки */}
        <div className="mt-6" role="tabpanel">
          {tab === "orders" && <AdminOrders />}
          {tab === "menu" && <AdminMenu />}
          {tab === "analytics" && <AdminAnalytics orders={orders} />}
        </div>
      </div>
    </div>
  );
}
