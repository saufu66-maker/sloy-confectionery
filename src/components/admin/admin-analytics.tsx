"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Banknote,
  ChartColumn,
  CreditCard,
  Inbox,
  Layers,
  ShoppingBag,
  Store,
  TrendingUp,
  Truck,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ORDER_STATUSES, ORDER_STATUS_META, PAYMENT_LABELS, DELIVERY_LABELS } from "@/lib/content";
import { DECORS, FILLINGS } from "@/lib/menu";
import { formatPrice } from "@/lib/pricing";
import type { Order } from "@/lib/types";
import { cn } from "@/lib/utils";

const STATUS_BAR_COLORS: Record<string, string> = {
  new: "#D79A2B",
  confirmed: "#4C7BB3",
  baking: "#A32C4E",
  delivering: "#6B5DC4",
  done: "#4E8C59",
  cancelled: "#B9A79E",
};

function MetricCard({
  icon,
  label,
  value,
  hint,
  tone = "light",
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  hint: string;
  tone?: "light" | "dark" | "berry";
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[24px] border p-5 sm:p-6",
        tone === "dark" && "grain border-cocoa bg-cocoa text-paper shadow-lift",
        tone === "berry" && "grain border-berry bg-gradient-to-br from-berry to-berry-dark text-paper shadow-lift",
        tone === "light" && "border-cocoa/10 bg-paper text-cocoa shadow-soft",
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <span
          className={cn(
            "grid size-10 place-items-center rounded-xl",
            tone === "light" ? "bg-sand text-berry" : tone === "dark" ? "bg-paper/10 text-gold" : "bg-paper/15 text-gold",
          )}
        >
          {icon}
        </span>
      </div>
      <p
        className={cn(
          "mt-5 text-[11.5px] font-bold uppercase tracking-[0.1em]",
          tone === "light" ? "text-cocoa-mute" : "text-paper/60",
        )}
      >
        {label}
      </p>
      <p className="mt-1.5 font-display text-[32px] leading-none tracking-[-0.01em]">{value}</p>
      <p className={cn("mt-2.5 text-[12px] leading-snug", tone === "light" ? "text-cocoa-soft" : "text-paper/65")}>
        {hint}
      </p>
    </div>
  );
}

function BarList({
  items,
  total,
  emptyText,
}: {
  items: { label: string; count: number; color?: string }[];
  total: number;
  emptyText: string;
}) {
  if (items.length === 0) {
    return <p className="rounded-2xl bg-cream/70 px-4 py-6 text-center text-[13px] text-cocoa-mute">{emptyText}</p>;
  }
  const max = Math.max(...items.map((item) => item.count), 1);
  return (
    <ul className="space-y-3.5">
      {items.map((item, index) => (
        <li key={item.label}>
          <div className="flex items-baseline justify-between gap-3 text-[13px]">
            <span className="flex min-w-0 items-center gap-2 font-medium text-cocoa">
              <span className="w-4 shrink-0 text-[11px] tabular-nums text-cocoa-mute">{index + 1}</span>
              <span className="truncate">{item.label}</span>
            </span>
            <span className="shrink-0 text-[12.5px] text-cocoa-mute">
              <span className="font-semibold tabular-nums text-cocoa">{item.count}</span>
              {" · "}
              {total > 0 ? Math.round((item.count / total) * 100) : 0}%
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-sand/80">
            <div
              className="h-full rounded-full transition-[width] duration-700 ease-out"
              style={{
                width: `${Math.max(6, (item.count / max) * 100)}%`,
                backgroundColor: item.color ?? "#a32c4e",
              }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function AdminAnalytics({ orders }: { orders: Order[] }) {
  const data = useMemo(() => {
    const valid = orders.filter((order) => order.status !== "cancelled");
    const revenue = valid.reduce((sum, order) => sum + order.total, 0);
    const avgCheck = valid.length ? Math.round(revenue / valid.length) : 0;
    const active = orders.filter((order) =>
      ["new", "confirmed", "baking", "delivering"].includes(order.status),
    ).length;
    const done = orders.filter((order) => order.status === "done").length;

    const statusCounts = ORDER_STATUSES.map((status) => ({
      label: ORDER_STATUS_META[status].label,
      count: orders.filter((order) => order.status === status).length,
      color: STATUS_BAR_COLORS[status],
    }));

    const fillingCounts = FILLINGS.map((filling) => ({
      label: filling.name,
      count: valid.filter((order) => order.config.filling === filling.id).length,
      color: filling.color,
    }))
      .filter((item) => item.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const decorCounts = DECORS.map((decor) => ({
      label: decor.name,
      count: valid.reduce(
        (sum, order) => sum + order.config.decor.filter((kind) => kind === decor.kind).length,
        0,
      ),
      color: "#d5b06a",
    }))
      .filter((item) => item.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const deliveryCount = valid.filter((order) => order.delivery.method === "delivery").length;
    const pickupCount = valid.length - deliveryCount;
    const onlineCount = valid.filter((order) => order.payment === "online").length;
    const cashCount = valid.length - onlineCount;
    const expressCount = valid.filter((order) => order.config.urgency === "express").length;
    const tiersCount = [1, 2, 3].map((tier) => ({
      tiers: tier,
      count: valid.filter((order) => order.config.tiers === tier).length,
    }));

    const totalDecorItems = valid.reduce((sum, order) => sum + order.config.decor.length, 0);

    return {
      valid,
      revenue,
      avgCheck,
      active,
      done,
      statusCounts,
      fillingCounts,
      decorCounts,
      deliveryCount,
      pickupCount,
      onlineCount,
      cashCount,
      expressCount,
      tiersCount,
      totalDecorItems,
    };
  }, [orders]);

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-[28px] border border-dashed border-cocoa/20 bg-paper/70 px-6 py-16 text-center">
        <span className="grid size-14 place-items-center rounded-full bg-sand text-cocoa-soft">
          <Inbox className="size-6" />
        </span>
        <h3 className="mt-4 font-display text-[26px] text-cocoa">Пока нет данных для аналитики</h3>
        <p className="mt-2 max-w-md text-[13.5px] leading-relaxed text-cocoa-soft">
          Оформите первый заказ — здесь появятся выручка, средний чек, популярные начинки и декор,
          распределение по статусам и способам получения.
        </p>
        <Button asChild className="mt-5">
          <Link href="/constructor">
            Собрать торт
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>
    );
  }

  const totalOrders = orders.length;
  const pct = (value: number, total: number) => (total > 0 ? Math.round((value / total) * 100) : 0);

  return (
    <div className="space-y-5">
      {/* Метрики */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          tone="dark"
          icon={<Wallet className="size-5" />}
          label="Выручка"
          value={formatPrice(data.revenue)}
          hint={`По ${data.valid.length} неотменённым заказам, включая доставку`}
        />
        <MetricCard
          icon={<TrendingUp className="size-5" />}
          label="Средний чек"
          value={formatPrice(data.avgCheck)}
          hint="Средняя стоимость торта с доставкой"
        />
        <MetricCard
          tone="berry"
          icon={<ShoppingBag className="size-5" />}
          label="Всего заказов"
          value={String(totalOrders)}
          hint={`${data.active} в работе · ${data.done} завершено · ${orders.length - data.active - data.done} отменено`}
        />
        <MetricCard
          icon={<Layers className="size-5" />}
          label="В работе сейчас"
          value={String(data.active)}
          hint={`${data.expressCount} срочных · ${pct(data.onlineCount, data.valid.length)}% предпочитают онлайн-оплату`}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Статусы */}
        <section className="rounded-[28px] border border-cocoa/10 bg-paper p-5 shadow-soft sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-sand text-berry">
              <ChartColumn className="size-5" />
            </span>
            <div>
              <h2 className="font-display text-[22px] leading-tight text-cocoa">Заказы по статусам</h2>
              <p className="text-[12px] text-cocoa-mute">Распределение всех {totalOrders} заказов</p>
            </div>
          </div>

          <div className="mt-5 flex h-3.5 overflow-hidden rounded-full bg-sand/70">
            {data.statusCounts
              .filter((item) => item.count > 0)
              .map((item) => (
                <div
                  key={item.label}
                  title={`${item.label}: ${item.count}`}
                  style={{ width: `${(item.count / totalOrders) * 100}%`, backgroundColor: item.color }}
                  className="h-full first:rounded-l-full last:rounded-r-full"
                />
              ))}
          </div>

          <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
            {data.statusCounts.map((item) => (
              <li key={item.label} className="flex items-center justify-between gap-3 rounded-2xl bg-cream/60 px-3.5 py-2.5">
                <span className="flex items-center gap-2 text-[12.5px] font-medium text-cocoa-soft">
                  <span className="size-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  {item.label}
                </span>
                <span className="text-[12.5px] tabular-nums text-cocoa-mute">
                  <span className="font-semibold text-cocoa">{item.count}</span> · {pct(item.count, totalOrders)}%
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* Популярные начинки */}
        <section className="rounded-[28px] border border-cocoa/10 bg-paper p-5 shadow-soft sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-sand text-berry">
              <TrendingUp className="size-5" />
            </span>
            <div>
              <h2 className="font-display text-[22px] leading-tight text-cocoa">Популярные начинки</h2>
              <p className="text-[12px] text-cocoa-mute">Среди {data.valid.length} активных и завершённых заказов</p>
            </div>
          </div>
          <div className="mt-5">
            <BarList
              items={data.fillingCounts}
              total={data.valid.length}
              emptyText="Пока нет данных о начинках"
            />
          </div>
        </section>

        {/* Декор */}
        <section className="rounded-[28px] border border-cocoa/10 bg-paper p-5 shadow-soft sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-sand text-berry">
              <Layers className="size-5" />
            </span>
            <div>
              <h2 className="font-display text-[22px] leading-tight text-cocoa">Что чаще добавляют в декор</h2>
              <p className="text-[12px] text-cocoa-mute">
                Всего {data.totalDecorItems} элементов декора в {data.valid.length} заказах
              </p>
            </div>
          </div>
          <div className="mt-5">
            <BarList
              items={data.decorCounts}
              total={data.valid.reduce((sum, order) => sum + order.config.decor.length, 0)}
              emptyText="В заказах пока не выбирали декор"
            />
          </div>
        </section>

        {/* Получение и оплата */}
        <section className="rounded-[28px] border border-cocoa/10 bg-paper p-5 shadow-soft sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-sand text-berry">
              <Truck className="size-5" />
            </span>
            <div>
              <h2 className="font-display text-[22px] leading-tight text-cocoa">Получение, оплата и ярусы</h2>
              <p className="text-[12px] text-cocoa-mute">Предпочтения клиентов по {data.valid.length} заказам</p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-cream/60 p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-cocoa-mute">Способ получения</p>
              <div className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-paper">
                <div className="h-full bg-berry" style={{ width: `${pct(data.deliveryCount, data.valid.length)}%` }} />
                <div className="h-full bg-gold" style={{ width: `${pct(data.pickupCount, data.valid.length)}%` }} />
              </div>
              <ul className="mt-3 space-y-1.5 text-[12.5px]">
                <li className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-cocoa-soft">
                    <Truck className="size-3.5 text-berry" /> {DELIVERY_LABELS.delivery}
                  </span>
                  <span className="font-semibold tabular-nums text-cocoa">
                    {data.deliveryCount} · {pct(data.deliveryCount, data.valid.length)}%
                  </span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-cocoa-soft">
                    <Store className="size-3.5 text-[#a17f3f]" /> {DELIVERY_LABELS.pickup}
                  </span>
                  <span className="font-semibold tabular-nums text-cocoa">
                    {data.pickupCount} · {pct(data.pickupCount, data.valid.length)}%
                  </span>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl bg-cream/60 p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-cocoa-mute">Способ оплаты</p>
              <div className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-paper">
                <div className="h-full bg-[#5a3628]" style={{ width: `${pct(data.onlineCount, data.valid.length)}%` }} />
                <div className="h-full bg-[#c18a5a]" style={{ width: `${pct(data.cashCount, data.valid.length)}%` }} />
              </div>
              <ul className="mt-3 space-y-1.5 text-[12.5px]">
                <li className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-cocoa-soft">
                    <CreditCard className="size-3.5 text-[#5a3628]" /> {PAYMENT_LABELS.online}
                  </span>
                  <span className="font-semibold tabular-nums text-cocoa">
                    {data.onlineCount} · {pct(data.onlineCount, data.valid.length)}%
                  </span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-cocoa-soft">
                    <Banknote className="size-3.5 text-[#c18a5a]" /> {PAYMENT_LABELS.cash}
                  </span>
                  <span className="font-semibold tabular-nums text-cocoa">
                    {data.cashCount} · {pct(data.cashCount, data.valid.length)}%
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-cocoa-mute">Количество ярусов</p>
            <div className="mt-3 grid grid-cols-3 gap-3">
              {data.tiersCount.map((item) => (
                <div key={item.tiers} className="rounded-2xl bg-cream/60 px-3 py-3 text-center">
                  <p className="font-display text-[26px] leading-none text-cocoa">{item.count}</p>
                  <p className="mt-1.5 text-[11.5px] text-cocoa-mute">
                    {item.tiers} {item.tiers === 1 ? "ярус" : "яруса"}
                  </p>
                  <div className="mx-auto mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-paper">
                    <div
                      className="h-full rounded-full bg-berry"
                      style={{ width: `${Math.max(4, pct(item.count, data.valid.length))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      <p className="px-1 text-[12px] leading-relaxed text-cocoa-mute">
        Аналитика считается по заказам, сохранённым в этом браузере. Отменённые заказы не учитываются
        в выручке, среднем чеке и популярности начинок. В демо-режиме данные не отправляются на сервер.
      </p>
    </div>
  );
}
