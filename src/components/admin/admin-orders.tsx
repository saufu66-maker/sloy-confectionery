"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Banknote,
  CalendarDays,
  Check,
  Clock,
  CreditCard,
  Inbox,
  MapPin,
  Phone,
  Search,
  Store,
  Trash2,
  Truck,
  User,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { CakeArt } from "@/components/cake/CakeArt";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  ORDER_STATUSES,
  ORDER_STATUS_META,
  PAYMENT_LABELS,
} from "@/lib/content";
import { SIZE_BY_ID } from "@/lib/menu";
import { formatPrice, getConfigSummaryEntries } from "@/lib/pricing";
import type { Order, OrderStatus } from "@/lib/types";
import {
  cn,
  formatDateWithWeekday,
  formatDateTime,
  formatDateTimeFull,
  formatPhoneDisplay,
} from "@/lib/utils";
import { useOrdersStore } from "@/store/orders-store";

type Filter = "all" | OrderStatus;

interface NextStep {
  status: OrderStatus;
  label: string;
}

function getNextStep(order: Order): NextStep | null {
  switch (order.status) {
    case "new":
      return { status: "confirmed", label: "Подтвердить" };
    case "confirmed":
      return { status: "baking", label: "Начать готовить" };
    case "baking":
      return order.delivery.method === "pickup"
        ? { status: "done", label: "Выдан клиенту" }
        : { status: "delivering", label: "Передать курьеру" };
    case "delivering":
      return { status: "done", label: "Доставлен" };
    case "cancelled":
      return { status: "confirmed", label: "Вернуть в работу" };
    case "done":
    default:
      return null;
  }
}

function StatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  const meta = ORDER_STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-semibold",
        meta.className,
        className,
      )}
    >
      <span className="size-1.5 rounded-full" style={{ backgroundColor: meta.dot }} />
      {meta.label}
    </span>
  );
}

function StatusSelect({
  value,
  onChange,
  label,
}: {
  value: OrderStatus;
  onChange: (status: OrderStatus) => void;
  label: string;
}) {
  return (
    <label className="relative inline-block">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as OrderStatus)}
        className="h-10 w-full cursor-pointer appearance-none rounded-full border border-cocoa/15 bg-paper pl-3.5 pr-8 text-[12.5px] font-semibold text-cocoa-soft outline-none transition-colors hover:border-cocoa/35 focus-visible:border-berry focus-visible:ring-2 focus-visible:ring-berry/25"
      >
        {ORDER_STATUSES.map((status) => (
          <option key={status} value={status}>
            {ORDER_STATUS_META[status].label}
          </option>
        ))}
      </select>
      <svg
        aria-hidden="true"
        viewBox="0 0 12 8"
        className="pointer-events-none absolute right-3 top-1/2 h-2 w-3 -translate-y-1/2 text-cocoa-mute"
      >
        <path d="M1 1.5 6 6.5l5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </label>
  );
}

function OrderDialog({
  order,
  onClose,
}: {
  order: Order;
  onClose: () => void;
}) {
  const updateStatus = useOrdersStore((state) => state.updateStatus);
  const removeOrder = useOrdersStore((state) => state.removeOrder);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const sizeObj = SIZE_BY_ID[order.config.size];
  const summary = getConfigSummaryEntries(order.config);
  const meta = ORDER_STATUS_META[order.status];

  const handleStatus = (status: OrderStatus) => {
    if (status === order.status) return;
    updateStatus(order.id, status);
    toast.success(`Заказ ${order.id}: статус «${ORDER_STATUS_META[status].label}»`);
  };

  const handleDelete = () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      window.setTimeout(() => setConfirmDelete(false), 3500);
      return;
    }
    removeOrder(order.id);
    toast(`Заказ ${order.id} удалён`);
    onClose();
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        title={`Заказ ${order.id}`}
        description={`${order.customer.name} · ${order.customer.phone}`}
        className="max-w-2xl"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 pr-10">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-berry">Заказ</p>
            <h2 className="mt-1 font-display text-[28px] leading-none text-cocoa">{order.id}</h2>
            <p className="mt-2 text-[12.5px] text-cocoa-mute">Оформлен {formatDateTimeFull(order.createdAt)}</p>
          </div>
          <StatusBadge status={order.status} />
        </div>

        <div className="mt-5 rounded-2xl border border-cocoa/10 bg-cream/60 px-4 py-3 text-[12.5px] leading-relaxed text-cocoa-soft">
          <span className="font-semibold text-cocoa">{meta.label}: </span>
          {meta.description}
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-[150px_minmax(0,1fr)]">
          <div className="overflow-hidden rounded-[22px] border border-cocoa/10 bg-[radial-gradient(110%_90%_at_50%_10%,#fdf8f1_0%,#f4e8da_55%,#e7d1bd_100%)] p-3">
            <CakeArt config={order.config} title="Торт из заказа" />
            <p className="mt-1 text-center text-[11.5px] font-medium text-cocoa-soft">
              {order.config.tiers} {order.config.tiers === 1 ? "ярус" : "яруса"} · {sizeObj.diameter} см
            </p>
          </div>

          <div className="space-y-3">
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="rounded-2xl bg-paper px-3.5 py-3 ring-1 ring-cocoa/10">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-cocoa-mute">
                  <User className="size-3" /> Клиент
                </p>
                <p className="mt-1.5 text-[13.5px] font-semibold text-cocoa">{order.customer.name}</p>
                <p className="mt-1.5 flex items-center gap-1.5 text-[12.5px] text-cocoa-soft">
                  <Phone className="size-3" />
                  {formatPhoneDisplay(order.customer.phone)}
                </p>
              </div>
              <div className="rounded-2xl bg-paper px-3.5 py-3 ring-1 ring-cocoa/10">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-cocoa-mute">
                  <CalendarDays className="size-3" /> Получение
                </p>
                <p className="mt-1.5 text-[13.5px] font-semibold text-cocoa">
                  {formatDateWithWeekday(order.delivery.date)}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-cocoa-soft">
                  <Clock className="size-3" />
                  {order.delivery.time}
                </p>
              </div>
              <div className="rounded-2xl bg-paper px-3.5 py-3 ring-1 ring-cocoa/10 sm:col-span-2">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-cocoa-mute">
                  {order.delivery.method === "delivery" ? <Truck className="size-3" /> : <Store className="size-3" />}
                  {order.delivery.method === "delivery" ? "Доставка курьером" : "Самовывоз"}
                </p>
                <p className="mt-1.5 flex items-start gap-1.5 text-[13px] leading-snug text-cocoa-soft">
                  <MapPin className="mt-0.5 size-3.5 shrink-0 text-berry" />
                  {order.delivery.method === "delivery" ? order.delivery.address : "Москва, ул. Малая Бронная, 12"}
                </p>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-2xl bg-paper px-3.5 py-3 ring-1 ring-cocoa/10 sm:col-span-2">
                <p className="flex items-center gap-1.5 text-[12.5px] text-cocoa-soft">
                  {order.payment === "online" ? <CreditCard className="size-3.5" /> : <Banknote className="size-3.5" />}
                  Оплата: <span className="font-semibold text-cocoa">{PAYMENT_LABELS[order.payment]}</span>
                </p>
                <p className="font-display text-[22px] leading-none text-cocoa">{formatPrice(order.total)}</p>
              </div>
            </div>

            {order.comment && (
              <div className="rounded-2xl border border-[#f0dcb8] bg-[#fbf3e3] px-3.5 py-3 text-[12.5px] leading-relaxed text-[#6c4c1c]">
                <span className="font-semibold">Комментарий клиента: </span>
                {order.comment}
              </div>
            )}
          </div>
        </div>

        <div className="mt-5 rounded-[22px] border border-cocoa/10 bg-paper p-4">
          <p className="text-[11.5px] font-bold uppercase tracking-[0.1em] text-cocoa-mute">Состав торта</p>
          <dl className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
            {summary.map((entry) => (
              <div key={entry.label} className="flex items-baseline justify-between gap-3 border-b border-cocoa/[0.07] pb-2 text-[12.5px]">
                <dt className="shrink-0 text-cocoa-mute">{entry.label}</dt>
                <dd className="text-right font-medium text-cocoa">{entry.value}</dd>
              </div>
            ))}
          </dl>
          <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
            {order.lines.map((line) => (
              <li key={line.label} className="flex items-baseline justify-between gap-3 text-[12px] text-cocoa-soft">
                <span>{line.label}</span>
                <span className="shrink-0 font-medium tabular-nums text-cocoa">{formatPrice(line.amount)}</span>
              </li>
            ))}
            <li className="flex items-baseline justify-between gap-3 text-[12px] text-cocoa-soft">
              <span>{order.delivery.method === "pickup" ? "Самовывоз" : "Доставка"}</span>
              <span className="font-medium tabular-nums text-cocoa">
                {order.deliveryFee === 0 ? "бесплатно" : formatPrice(order.deliveryFee)}
              </span>
            </li>
          </ul>
        </div>

        <div className="mt-6 flex flex-col gap-3 border-t border-cocoa/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <StatusSelect value={order.status} onChange={handleStatus} label={`Статус заказа ${order.id}`} />
            <Link
              href={`/order?id=${encodeURIComponent(order.id)}`}
              target="_blank"
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-cocoa/15 px-4 text-[12.5px] font-semibold text-cocoa-soft transition-colors hover:border-cocoa/35 hover:text-cocoa"
            >
              Страница клиента
              <ArrowUpRight className="size-3.5" />
            </Link>
          </div>
          <button
            type="button"
            onClick={handleDelete}
            className={cn(
              "inline-flex h-10 items-center justify-center gap-2 rounded-full border px-4 text-[12.5px] font-semibold transition-all active:scale-95",
              confirmDelete
                ? "border-[#9b2d35] bg-[#9b2d35] text-paper"
                : "border-transparent text-cocoa-mute hover:border-[#e2c2c4] hover:bg-[#fbeceb] hover:text-[#9b2d35]",
            )}
          >
            {confirmDelete ? <Check className="size-3.5" /> : <Trash2 className="size-3.5" />}
            {confirmDelete ? "Точно удалить?" : "Удалить заказ"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function AdminOrders() {
  const orders = useOrdersStore((state) => state.orders);
  const updateStatus = useOrdersStore((state) => state.updateStatus);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(6);
  const [detailId, setDetailId] = useState<string | null>(null);

  const sorted = useMemo(
    () => [...orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [orders],
  );

  const counts = useMemo(() => {
    const base: Record<Filter, number> = {
      all: sorted.length,
      new: 0,
      confirmed: 0,
      baking: 0,
      delivering: 0,
      done: 0,
      cancelled: 0,
    };
    for (const order of sorted) base[order.status] += 1;
    return base;
  }, [sorted]);

  const filtered = useMemo(() => {
    const digits = query.replace(/\D/g, "");
    const needle = query.trim().toLowerCase();
    return sorted.filter((order) => {
      if (filter !== "all" && order.status !== filter) return false;
      if (!needle) return true;
      const haystack = `${order.id} ${order.customer.name} ${order.customer.phone}`.toLowerCase();
      if (haystack.includes(needle)) return true;
      if (digits.length >= 3 && order.customer.phone.replace(/\D/g, "").includes(digits)) return true;
      return false;
    });
  }, [sorted, filter, query]);

  const detailOrder = detailId ? orders.find((order) => order.id === detailId) ?? null : null;

  const tabs: { id: Filter; label: string }[] = [
    { id: "all", label: "Все" },
    ...ORDER_STATUSES.map((status) => ({ id: status, label: ORDER_STATUS_META[status].label })),
  ];

  const applyStatus = (order: Order, status: OrderStatus) => {
    if (status === order.status) return;
    updateStatus(order.id, status);
    toast.success(`${order.id}: статус «${ORDER_STATUS_META[status].label}»`, {
      description: "Клиент увидит обновление на странице заказа.",
    });
  };

  const resetFilters = () => {
    setFilter("all");
    setQuery("");
    setVisible(6);
  };

  return (
    <div className="space-y-5">
      {/* Фильтры */}
      <div className="rounded-[26px] border border-cocoa/10 bg-paper p-4 shadow-soft sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="no-scrollbar -mx-1 flex items-center gap-1.5 overflow-x-auto px-1" role="tablist" aria-label="Фильтр по статусу">
            {tabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setFilter(tab.id);
                    setVisible(6);
                  }}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-[12.5px] font-semibold transition-all duration-200 active:scale-95",
                    active
                      ? "border-cocoa bg-cocoa text-paper"
                      : "border-cocoa/12 bg-cream/60 text-cocoa-soft hover:border-cocoa/30 hover:text-cocoa",
                  )}
                >
                  {tab.label}
                  <span
                    className={cn(
                      "grid min-w-4.5 place-items-center rounded-full px-1 text-[10.5px] font-bold leading-[18px] tabular-nums",
                      active ? "bg-paper/15 text-gold" : "bg-cocoa/[0.06] text-cocoa-mute",
                    )}
                  >
                    {counts[tab.id]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-[260px]">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-cocoa-mute" />
            <input
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setVisible(6);
              }}
              placeholder="Номер, имя или телефон…"
              aria-label="Поиск по заказам"
              className="h-10 w-full rounded-full border border-cocoa/15 bg-paper pl-10 pr-9 text-[13px] text-cocoa outline-none transition-colors placeholder:text-cocoa-mute focus-visible:border-berry focus-visible:ring-2 focus-visible:ring-berry/25"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setVisible(6);
                }}
                aria-label="Очистить поиск"
                className="absolute right-3 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-full text-cocoa-mute hover:bg-sand hover:text-cocoa"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Список */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center rounded-[28px] border border-dashed border-cocoa/20 bg-paper/70 px-6 py-14 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-sand text-cocoa-soft">
            <Inbox className="size-6" />
          </span>
          <h3 className="mt-4 font-display text-[24px] text-cocoa">
            {sorted.length === 0 ? "Заказов пока нет" : "Ничего не найдено"}
          </h3>
          <p className="mt-2 max-w-sm text-[13.5px] leading-relaxed text-cocoa-soft">
            {sorted.length === 0
              ? "Оформите первый заказ в конструкторе — он появится здесь с данными клиента и составом торта."
              : "Попробуйте изменить статус или поисковый запрос."}
          </p>
          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
            {(filter !== "all" || query) && (
              <Button variant="outline" onClick={resetFilters}>
                Сбросить фильтры
              </Button>
            )}
            <Button asChild>
              <Link href="/constructor">
                Собрать торт
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      ) : (
        <>
          <ul className="space-y-3.5">
            {filtered.slice(0, visible).map((order) => {
              const next = getNextStep(order);
              const sizeObj = SIZE_BY_ID[order.config.size];
              return (
                <li
                  key={order.id}
                  className="rounded-[24px] border border-cocoa/10 bg-paper p-4 shadow-soft transition-shadow hover:shadow-card sm:p-5"
                >
                  <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                    {/* Основная информация */}
                    <div className="flex min-w-0 items-start gap-3.5">
                      <span
                        className={cn(
                          "mt-0.5 grid size-11 shrink-0 place-items-center rounded-2xl",
                          order.status === "new"
                            ? "bg-berry text-paper"
                            : order.status === "cancelled"
                              ? "bg-[#efe6dd] text-cocoa-mute"
                              : "bg-sand text-berry",
                        )}
                      >
                        {order.delivery.method === "delivery" ? (
                          <Truck className="size-5" />
                        ) : (
                          <Store className="size-5" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                          <p className="font-display text-[20px] leading-none text-cocoa">{order.id}</p>
                          <StatusBadge status={order.status} />
                          {order.config.urgency === "express" && (
                            <span className="rounded-full bg-gold/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[#7a5a24]">
                              срочно
                            </span>
                          )}
                        </div>
                        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-cocoa-soft">
                          <span className="font-semibold text-cocoa">{order.customer.name}</span>
                          <span className="inline-flex items-center gap-1 text-cocoa-mute">
                            <Phone className="size-3" />
                            {formatPhoneDisplay(order.customer.phone)}
                          </span>
                        </p>
                        <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-cocoa-mute">
                          <span className="inline-flex items-center gap-1">
                            <CalendarDays className="size-3" />
                            {formatDateWithWeekday(order.delivery.date)}, {order.delivery.time}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="size-3" />
                            оформлен {formatDateTime(order.createdAt)}
                          </span>
                          <span>
                            {order.config.tiers} {order.config.tiers === 1 ? "ярус" : "яруса"} · {sizeObj.diameter} см
                          </span>
                        </p>
                        {order.delivery.method === "delivery" && order.delivery.address && (
                          <p className="mt-1 flex items-start gap-1 text-[12px] text-cocoa-mute">
                            <MapPin className="mt-px size-3 shrink-0" />
                            <span className="truncate">{order.delivery.address}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Сумма и действия */}
                    <div className="flex shrink-0 flex-col gap-3 border-t border-cocoa/10 pt-4 sm:flex-row sm:items-center sm:justify-between xl:border-0 xl:pt-0">
                      <div className="sm:text-right">
                        <p className="font-display text-[22px] leading-none text-cocoa">{formatPrice(order.total)}</p>
                        <p className="mt-1.5 text-[11.5px] text-cocoa-mute">
                          {order.payment === "online" ? "онлайн (демо)" : "при получении"}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {next && (
                          <Button
                            size="sm"
                            variant={next.status === "confirmed" && order.status === "new" ? "primary" : "dark"}
                            className="h-10 px-4"
                            onClick={() => applyStatus(order, next.status)}
                          >
                            {next.label}
                            <ArrowRight className="size-3.5" />
                          </Button>
                        )}
                        <StatusSelect
                          value={order.status}
                          onChange={(status) => applyStatus(order, status)}
                          label={`Статус заказа ${order.id}`}
                        />
                        <button
                          type="button"
                          onClick={() => setDetailId(order.id)}
                          className="inline-flex h-10 items-center gap-1.5 rounded-full border border-cocoa/15 px-3.5 text-[12.5px] font-semibold text-cocoa-soft transition-colors hover:border-cocoa/35 hover:text-cocoa"
                        >
                          Подробнее
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {filtered.length > visible && (
            <div className="flex justify-center pt-1">
              <Button variant="outline" onClick={() => setVisible((value) => value + 6)}>
                Показать ещё ({filtered.length - visible})
              </Button>
            </div>
          )}
          <p className="text-center text-[12px] text-cocoa-mute" aria-live="polite">
            Показано {Math.min(visible, filtered.length)} из {filtered.length}
          </p>
        </>
      )}

      {detailOrder && <OrderDialog key={detailOrder.id} order={detailOrder} onClose={() => setDetailId(null)} />}
    </div>
  );
}
