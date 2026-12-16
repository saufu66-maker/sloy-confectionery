"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  CalendarDays,
  Check,
  Clock,
  CreditCard,
  MapPin,
  Phone,
  SearchX,
  SlidersHorizontal,
  Store,
  Truck,
  X,
} from "lucide-react";
import { CakeArt } from "@/components/cake/CakeArt";
import { Button } from "@/components/ui/button";
import { BRAND, ORDER_STATUS_META } from "@/lib/content";
import { SIZE_BY_ID } from "@/lib/menu";
import { formatPrice, getConfigSummaryEntries } from "@/lib/pricing";
import type { OrderStatus } from "@/lib/types";
import { cn, formatDateWithWeekday, formatDateTimeFull, formatPhoneDisplay } from "@/lib/utils";
import { useConstructorStore } from "@/store/constructor-store";
import { useOrdersStore } from "@/store/orders-store";

const TRACK: { status: OrderStatus; label: string; hint: string }[] = [
  { status: "new", label: "Принят", hint: "Ждёт подтверждения" },
  { status: "confirmed", label: "Подтверждён", hint: "Детали согласованы" },
  { status: "baking", label: "Готовим", hint: "Печём и собираем" },
  { status: "delivering", label: "В пути", hint: "Курьер везёт торт" },
  { status: "done", label: "Доставлен", hint: "Приятного аппетита" },
];

export function OrderSkeleton() {
  return (
    <div className="wrap pt-9 md:pt-12" aria-busy="true" aria-label="Загружаем заказ">
      <div className="skeleton h-4 w-36 rounded-full" />
      <div className="skeleton mt-4 h-12 w-[55%] max-w-lg rounded-2xl" />
      <div className="skeleton mt-7 h-[96px] w-full rounded-[26px]" />
      <div className="mt-6 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="skeleton h-[440px] rounded-[30px]" />
        <div className="skeleton h-[440px] rounded-[30px]" />
      </div>
    </div>
  );
}

export function OrderDetails() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const hydrated = useOrdersStore((state) => state.hydrated);
  const applyConfig = useConstructorStore((state) => state.applyConfig);
  const orderId = searchParams.get("id") ?? "";

  // Страховка от двойного кодирования номера в адресной строке.
  const decodedId = useMemo(() => {
    try {
      return decodeURIComponent(orderId).trim();
    } catch {
      return orderId.trim();
    }
  }, [orderId]);

  const order = useOrdersStore((state) =>
    state.orders.find((item) => item.id === decodedId || item.id === orderId),
  );

  if (!hydrated) return <OrderSkeleton />;

  if (!order) {
    return (
      <div className="wrap flex flex-col items-center py-24 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-sand text-cocoa-soft">
          <SearchX className="size-6" />
        </span>
        <p className="eyebrow mt-6">Заказ не найден</p>
        <h1 className="mt-3 font-display text-[34px] leading-tight text-cocoa sm:text-[42px]">
          Не нашли заказ{decodedId ? ` № ${decodedId}` : ""}
        </h1>
        <p className="mt-3 max-w-md text-[14.5px] leading-relaxed text-cocoa-soft">
          Заказы хранятся в браузере, в котором вы их оформляли. Если вы открыли ссылку
          с другого устройства или очистили данные сайта — заказ мог не сохраниться.
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg" className="h-13 px-7">
            <Link href="/constructor">
              Собрать новый торт
              <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="h-13 px-6">
            <Link href="/catalog">В каталог</Link>
          </Button>
        </div>
      </div>
    );
  }

  const statusMeta = ORDER_STATUS_META[order.status];
  const isCancelled = order.status === "cancelled";
  const activeIndex = TRACK.findIndex((item) => item.status === order.status);
  const sizeObj = SIZE_BY_ID[order.config.size];
  const summary = getConfigSummaryEntries(order.config);

  const repeatOrder = () => {
    applyConfig(order.config);
    router.push("/constructor");
  };

  return (
    <div className="relative pb-20">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -right-32 top-0 size-[440px] rounded-full bg-[radial-gradient(circle,rgba(213,176,106,0.2),transparent_65%)]" />
        <div className="absolute -left-40 top-[50%] size-[420px] rounded-full bg-[radial-gradient(circle,rgba(163,44,78,0.08),transparent_65%)]" />
      </div>

      <div className="wrap pt-8 md:pt-11">
        <Link
          href="/catalog"
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-cocoa-soft transition-colors hover:text-berry"
        >
          <ArrowLeft className="size-4" />
          В каталог
        </Link>

        <div className="mt-4 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Личный кабинет · Заказ</p>
            <h1 className="mt-3 font-display text-[36px] leading-[1.04] tracking-[-0.02em] text-cocoa sm:text-[46px]">
              Заказ {order.id}
            </h1>
            <p className="mt-3 text-[14px] leading-relaxed text-cocoa-soft">
              Оформлен {formatDateTimeFull(order.createdAt)} · {order.customer.name}
            </p>
          </div>
          <span
            className={cn(
              "inline-flex w-fit items-center gap-2 rounded-full border px-4 py-2 text-[13px] font-semibold",
              statusMeta.className,
            )}
          >
            <span className="size-2 rounded-full" style={{ backgroundColor: statusMeta.dot }} />
            {statusMeta.label}
            <span className="font-normal opacity-70">· {statusMeta.description}</span>
          </span>
        </div>

        {/* Трекер статуса */}
        <div className="mt-7 rounded-[28px] border border-cocoa/10 bg-paper p-5 shadow-soft sm:p-6">
          {isCancelled ? (
            <div className="flex items-start gap-3.5 rounded-2xl bg-[#f3ece8] px-4 py-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#e3d7d0] text-[#7a6259]">
                <X className="size-5" />
              </span>
              <div>
                <p className="font-semibold text-cocoa">Заказ отменён</p>
                <p className="mt-1 text-[13px] leading-relaxed text-cocoa-soft">
                  Если отмена произошла по ошибке или вы хотите оформить заказ заново — соберите торт
                  в конструкторе или позвоните нам: {BRAND.phoneDisplay}.
                </p>
              </div>
            </div>
          ) : (
            <ol className="grid gap-4 sm:grid-cols-5 sm:gap-2">
              {TRACK.map((step, index) => {
                const complete = activeIndex > index;
                const current = activeIndex === index;
                return (
                  <li key={step.status} className="relative flex items-center gap-3 sm:flex-col sm:items-start sm:gap-0">
                    {index < TRACK.length - 1 && (
                      <span
                        aria-hidden="true"
                        className={cn(
                          "absolute left-[29px] top-9 h-[calc(100%+4px)] w-[2px] sm:left-[36px] sm:top-[18px] sm:h-[2px] sm:w-[calc(100%-16px)]",
                          complete ? "bg-berry" : "bg-cocoa/10",
                        )}
                      />
                    )}
                    <span
                      className={cn(
                        "relative z-10 grid size-9 shrink-0 place-items-center rounded-full border-2 text-[12px] font-bold transition-colors",
                        complete
                          ? "border-berry bg-berry text-paper"
                          : current
                            ? "border-berry bg-[#fdf6f3] text-berry ring-4 ring-berry/15"
                            : "border-cocoa/15 bg-paper text-cocoa-mute",
                      )}
                    >
                      {complete ? <Check className="size-4" strokeWidth={3} /> : String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 sm:mt-3 sm:pr-2">
                      <p
                        className={cn(
                          "text-[13.5px] font-semibold leading-tight",
                          current ? "text-berry" : complete ? "text-cocoa" : "text-cocoa-mute",
                        )}
                      >
                        {step.label}
                      </p>
                      <p className="mt-1 text-[11.5px] leading-snug text-cocoa-mute">{step.hint}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[0.88fr_1.12fr]">
          {/* Превью */}
          <div className="relative overflow-hidden rounded-[30px] border border-cocoa/10 bg-[radial-gradient(110%_90%_at_50%_10%,#fdf8f1_0%,#f4e8da_50%,#e7d1bd_100%)] p-6 shadow-soft sm:p-8">
            <span className="absolute left-5 top-5 rounded-full border border-white/70 bg-white/65 px-3 py-1.5 text-[11.5px] font-semibold text-cocoa-soft backdrop-blur">
              {order.config.urgency === "express" ? "Срочный · 24 ч" : "Стандарт · 48 ч"}
            </span>
            <div className="mx-auto w-[82%] max-w-[300px] pt-6">
              <CakeArt config={order.config} title="Торт из заказа" />
            </div>
            <div className="mt-4 text-center">
              <h2 className="font-display text-[26px] leading-tight text-cocoa">
                {order.config.tiers} {order.config.tiers === 1 ? "ярус" : "яруса"} · {sizeObj.diameter} см
              </h2>
              <p className="mt-1.5 text-[13px] text-cocoa-mute">
                {sizeObj.name} · {sizeObj.portions}
              </p>
            </div>
          </div>

          <div className="space-y-5">
            {/* Получение */}
            <section className="rounded-[28px] border border-cocoa/10 bg-paper p-5 shadow-soft sm:p-6">
              <h2 className="font-display text-[24px] leading-none text-cocoa">Получение и оплата</h2>
              <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-cream/70 p-4">
                  <dt className="flex items-center gap-2 text-[11.5px] font-bold uppercase tracking-[0.1em] text-cocoa-mute">
                    <CalendarDays className="size-3.5 text-berry" />
                    Дата и время
                  </dt>
                  <dd className="mt-2 text-[14px] font-semibold leading-snug text-cocoa">
                    {formatDateWithWeekday(order.delivery.date)}
                  </dd>
                  <dd className="mt-1 flex items-center gap-1.5 text-[13px] text-cocoa-soft">
                    <Clock className="size-3.5" />
                    {order.delivery.time}
                  </dd>
                </div>
                <div className="rounded-2xl bg-cream/70 p-4">
                  <dt className="flex items-center gap-2 text-[11.5px] font-bold uppercase tracking-[0.1em] text-cocoa-mute">
                    {order.delivery.method === "delivery" ? (
                      <Truck className="size-3.5 text-berry" />
                    ) : (
                      <Store className="size-3.5 text-berry" />
                    )}
                    {order.delivery.method === "delivery" ? "Доставка курьером" : "Самовывоз"}
                  </dt>
                  <dd className="mt-2 text-[14px] font-semibold leading-snug text-cocoa">
                    {order.delivery.method === "delivery" ? order.delivery.address : BRAND.address}
                  </dd>
                  <dd className="mt-1 flex items-start gap-1.5 text-[12.5px] leading-snug text-cocoa-soft">
                    <MapPin className="mt-0.5 size-3.5 shrink-0" />
                    {order.delivery.method === "delivery"
                      ? "Курьер передаст торт лично в руки в выбранный интервал"
                      : `${BRAND.metro}. ${BRAND.pickupHours}`}
                  </dd>
                </div>
                <div className="rounded-2xl bg-cream/70 p-4">
                  <dt className="flex items-center gap-2 text-[11.5px] font-bold uppercase tracking-[0.1em] text-cocoa-mute">
                    {order.payment === "online" ? (
                      <CreditCard className="size-3.5 text-berry" />
                    ) : (
                      <Banknote className="size-3.5 text-berry" />
                    )}
                    Оплата
                  </dt>
                  <dd className="mt-2 text-[14px] font-semibold leading-snug text-cocoa">
                    {order.payment === "online" ? "Онлайн на сайте" : "При получении"}
                  </dd>
                  <dd className="mt-1 text-[12.5px] leading-snug text-cocoa-soft">
                    {order.payment === "online"
                      ? "Демо-режим: оплата не списана"
                      : "Наличными или картой курьеру"}
                  </dd>
                </div>
                <div className="rounded-2xl bg-cream/70 p-4">
                  <dt className="flex items-center gap-2 text-[11.5px] font-bold uppercase tracking-[0.1em] text-cocoa-mute">
                    <Phone className="size-3.5 text-berry" />
                    Контакт
                  </dt>
                  <dd className="mt-2 text-[14px] font-semibold leading-snug text-cocoa">{order.customer.name}</dd>
                  <dd className="mt-1 text-[13px] text-cocoa-soft">{formatPhoneDisplay(order.customer.phone)}</dd>
                </div>
              </dl>
              {order.comment && (
                <div className="mt-4 rounded-2xl border border-cocoa/10 px-4 py-3 text-[13px] leading-relaxed text-cocoa-soft">
                  <span className="font-semibold text-cocoa">Комментарий: </span>
                  {order.comment}
                </div>
              )}
              {!isCancelled && order.status !== "done" && (
                <p className="mt-4 flex items-start gap-2 text-[12.5px] leading-relaxed text-cocoa-mute">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-berry" />
                  Изменить состав или время можно бесплатно, пока до выдачи больше 24 часов. Позвоните нам:{" "}
                  <a href={`tel:${BRAND.phoneHref}`} className="font-semibold text-cocoa underline decoration-cocoa/25 underline-offset-2">
                    {BRAND.phoneDisplay}
                  </a>
                  .
                </p>
              )}
            </section>

            {/* Состав и стоимость */}
            <section className="rounded-[28px] border border-cocoa/10 bg-paper p-5 shadow-soft sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-[24px] leading-none text-cocoa">Состав и стоимость</h2>
                <span className="rounded-full border border-cocoa/12 bg-cream/80 px-3 py-1.5 text-[12px] font-medium text-cocoa-soft">
                  {sizeObj.portions}
                </span>
              </div>

              <dl className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                {summary.map((entry) => (
                  <div key={entry.label} className="flex items-baseline justify-between gap-4 border-b border-cocoa/[0.07] pb-2.5">
                    <dt className="shrink-0 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-cocoa-mute">
                      {entry.label}
                    </dt>
                    <dd className="text-right text-[13px] font-medium leading-snug text-cocoa">{entry.value}</dd>
                  </div>
                ))}
              </dl>

              <ul className="mt-5 space-y-2 rounded-2xl bg-cream/60 p-4">
                {order.lines.map((line) => (
                  <li key={line.label} className="flex items-baseline justify-between gap-3 text-[12.5px]">
                    <span className="text-cocoa-soft">{line.label}</span>
                    <span className="shrink-0 font-medium tabular-nums text-cocoa">{formatPrice(line.amount)}</span>
                  </li>
                ))}
                <li className="flex items-baseline justify-between gap-3 border-t border-cocoa/10 pt-2 text-[12.5px] text-cocoa-soft">
                  <span>{order.delivery.method === "pickup" ? "Самовывоз" : "Доставка курьером"}</span>
                  <span className="font-medium tabular-nums text-cocoa">
                    {order.deliveryFee === 0 ? "Бесплатно" : formatPrice(order.deliveryFee)}
                  </span>
                </li>
              </ul>

              <div className="mt-4 flex items-end justify-between gap-4 border-t border-cocoa/12 pt-4">
                <span className="font-display text-[22px] text-cocoa">Итого</span>
                <span className="font-display text-[32px] leading-none text-berry">{formatPrice(order.total)}</span>
              </div>
            </section>

            {/* Действия */}
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button size="lg" className="h-13 px-7" onClick={repeatOrder}>
                <SlidersHorizontal className="size-4" />
                Открыть в конструкторе
              </Button>
              <Button asChild variant="outline" size="lg" className="h-13 px-6">
                <Link href="/catalog">Выбрать другой торт</Link>
              </Button>
            </div>
            <p className="text-[12px] leading-relaxed text-cocoa-mute">
              Заказ хранится в этом браузере. Статус обновляет кондитер в{" "}
              <Link href="/admin" className="font-semibold text-cocoa underline decoration-cocoa/25 underline-offset-2 hover:text-berry">
                панели управления
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
