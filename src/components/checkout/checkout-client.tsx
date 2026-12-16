"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Banknote,
  CalendarDays,
  Check,
  Clock,
  CreditCard,
  LoaderCircle,
  MapPin,
  PartyPopper,
  Pencil,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Store,
  Truck,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { CakeArt } from "@/components/cake/CakeArt";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/field";
import { BRAND, TIME_SLOTS } from "@/lib/content";
import { SIZE_BY_ID } from "@/lib/menu";
import {
  formatPrice,
  getConfigSummaryEntries,
  getDeliveryFee,
} from "@/lib/pricing";
import type { Order } from "@/lib/types";
import {
  addDays,
  cn,
  daysBetween,
  formatDateLong,
  formatDateWithWeekday,
  formatPhoneDisplay,
  formatPhoneInput,
  isValidPhone,
  normalizePhone,
  startOfDay,
  toISODate,
} from "@/lib/utils";
import { useOrdersStore } from "@/store/orders-store";
import { useSafeConstructor } from "@/store/use-safe-constructor";

/* ------------------------------- Zod-схема -------------------------------- */

function createSchema(leadDays: number) {
  return z
    .object({
      name: z
        .string()
        .trim()
        .min(2, "Укажите имя — минимум 2 символа")
        .max(60, "Слишком длинное имя"),
      phone: z
        .string()
        .trim()
        .refine((value) => isValidPhone(value), "Введите телефон в формате +7 (999) 123-45-67"),
      method: z.enum(["delivery", "pickup"]),
      address: z.string().trim().max(200, "Слишком длинный адрес"),
      date: z.string().min(1, "Выберите дату"),
      time: z.string().min(1, "Выберите интервал"),
      payment: z.enum(["online", "cash"]),
      comment: z.string().trim().max(400, "Не больше 400 символов"),
      agree: z.boolean(),
    })
    .superRefine((data, ctx) => {
      if (data.method === "delivery" && data.address.trim().length < 8) {
        ctx.addIssue({
          code: "custom",
          path: ["address"],
          message: "Укажите улицу, дом и квартиру — минимум 8 символов",
        });
      }

      if (data.date) {
        const parsed = /^\d{4}-\d{2}-\d{2}$/.test(data.date)
          ? new Date(
              Number(data.date.slice(0, 4)),
              Number(data.date.slice(5, 7)) - 1,
              Number(data.date.slice(8, 10)),
            )
          : null;
        if (!parsed || Number.isNaN(parsed.getTime())) {
          ctx.addIssue({ code: "custom", path: ["date"], message: "Некорректная дата" });
        } else {
          const diff = daysBetween(new Date(), parsed);
          if (diff < leadDays) {
            ctx.addIssue({
              code: "custom",
              path: ["date"],
              message:
                leadDays === 1
                  ? "Срочный заказ можно оформить минимум на завтра"
                  : "Нужна дата минимум через 2 дня. Раньше — только срочный заказ в конструкторе",
            });
          }
          if (diff > 120) {
            ctx.addIssue({
              code: "custom",
              path: ["date"],
              message: "Принимаем заказы не дальше, чем на 4 месяца вперёд",
            });
          }
        }
      }

      if (!data.agree) {
        ctx.addIssue({
          code: "custom",
          path: ["agree"],
          message: "Нужно согласие на обработку данных",
        });
      }
    });
}

type CheckoutValues = z.infer<ReturnType<typeof createSchema>>;

/* ------------------------------ Вспомогательное ----------------------------- */

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 flex items-start gap-1.5 text-[12.5px] font-medium text-[#a4353b]">
      <AlertCircle className="mt-px size-3.5 shrink-0" />
      {message}
    </p>
  );
}

function SectionCard({
  step,
  title,
  subtitle,
  icon,
  children,
}: {
  step: string;
  title: string;
  subtitle?: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[28px] border border-cocoa/10 bg-paper p-5 shadow-soft sm:p-7">
      <div className="flex items-start gap-3.5">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-sand text-berry">
          {icon}
        </span>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-berry">{step}</p>
          <h2 className="mt-1 font-display text-[24px] leading-[1.1] text-cocoa sm:text-[27px]">{title}</h2>
          {subtitle && <p className="mt-1.5 text-[13px] leading-relaxed text-cocoa-soft">{subtitle}</p>}
        </div>
      </div>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function shortDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, (m ?? 1) - 1, d ?? 1);
  return new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "short", weekday: "short" }).format(date);
}

function fireConfetti() {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  import("canvas-confetti")
    .then(({ default: confetti }) => {
      const colors = ["#a32c4e", "#d5b06a", "#5a3628", "#f6ead9", "#cf8d9e"];
      const base = { colors, disableForReducedMotion: true, zIndex: 80 };
      confetti({ ...base, particleCount: 70, spread: 70, startVelocity: 42, origin: { x: 0.5, y: 0.62 } });
      window.setTimeout(() => {
        confetti({ ...base, particleCount: 45, angle: 60, spread: 55, origin: { x: 0.1, y: 0.7 } });
        confetti({ ...base, particleCount: 45, angle: 120, spread: 55, origin: { x: 0.9, y: 0.7 } });
      }, 180);
      window.setTimeout(() => {
        confetti({ ...base, particleCount: 60, spread: 100, startVelocity: 30, scalar: 0.8, origin: { x: 0.5, y: 0.4 } });
      }, 420);
    })
    .catch(() => {});
}

/* --------------------------------- Каркас --------------------------------- */

export function CheckoutSkeleton() {
  return (
    <div className="wrap pt-9 md:pt-12" aria-busy="true" aria-label="Загружаем оформление заказа">
      <div className="skeleton h-4 w-32 rounded-full" />
      <div className="skeleton mt-4 h-12 w-[60%] max-w-md rounded-2xl" />
      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="space-y-5">
          <div className="skeleton h-[300px] rounded-[28px]" />
          <div className="skeleton h-[360px] rounded-[28px]" />
        </div>
        <div className="skeleton h-[520px] rounded-[28px]" />
      </div>
    </div>
  );
}

/* ------------------------------ Основной блок ------------------------------ */

export function CheckoutClient() {
  const { config, overrides, breakdown, hydrated } = useSafeConstructor();
  const addOrder = useOrdersStore((state) => state.addOrder);
  const [successOrder, setSuccessOrder] = useState<Order | null>(null);
  const [processing, setProcessing] = useState(false);

  const leadDays = config.urgency === "express" ? 1 : 2;
  const schema = useMemo(() => createSchema(leadDays), [leadDays]);

  const today = useMemo(() => startOfDay(new Date()), []);
  const minDate = useMemo(() => addDays(today, leadDays), [today, leadDays]);
  const minDateIso = toISODate(minDate);
  const maxDateIso = toISODate(addDays(today, 120));
  const quickDates = useMemo(
    () => [0, 1, 2].map((offset) => toISODate(addDays(minDate, offset))),
    [minDate],
  );

  const {
    register,
    handleSubmit,
    setValue,
    control,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutValues>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: {
      name: "",
      phone: "",
      method: "delivery",
      address: "",
      date: "",
      time: "",
      payment: "online",
      comment: "",
      agree: false,
    },
  });

  const method = useWatch({ control, name: "method" });
  const payment = useWatch({ control, name: "payment" });
  const date = useWatch({ control, name: "date" });
  const time = useWatch({ control, name: "time" });
  const agree = useWatch({ control, name: "agree" });
  const phoneValue = useWatch({ control, name: "phone" });

  const deliveryFee = getDeliveryFee(breakdown.subtotal, method);
  const total = breakdown.subtotal + deliveryFee;
  const sizeObj = SIZE_BY_ID[config.size];
  const summaryEntries = useMemo(() => getConfigSummaryEntries(config, overrides), [config, overrides]);

  // Если дата перестала подходить после смены срочности — мягко поправим
  useEffect(() => {
    if (date && date < minDateIso) {
      setValue("date", "", { shouldValidate: false });
    }
  }, [date, minDateIso, setValue]);

  useEffect(() => {
    if (successOrder) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [successOrder]);

  if (!hydrated) {
    return <CheckoutSkeleton />;
  }

  const onSubmit = async (values: CheckoutValues) => {
    if (processing) return;
    setProcessing(true);
    try {
      // Имитация платёжного шлюза / отправки заказа
      await new Promise((resolve) => window.setTimeout(resolve, values.payment === "online" ? 1100 : 650));
      const order = addOrder({
        customer: { name: values.name.trim(), phone: normalizePhone(values.phone) },
        delivery: {
          method: values.method,
          address: values.method === "delivery" ? values.address.trim() : undefined,
          date: values.date,
          time: values.time,
        },
        payment: values.payment,
        comment: values.comment.trim() || undefined,
        config,
        lines: breakdown.lines,
        subtotal: breakdown.subtotal,
        deliveryFee,
        total,
      });
      setSuccessOrder(order);
      fireConfetti();
    } catch {
      setError("root", {
        message: "Не удалось сохранить заказ. Проверьте, что в браузере разрешено локальное хранилище, и попробуйте снова.",
      });
      toast.error("Заказ не сохранён");
    } finally {
      setProcessing(false);
    }
  };

  if (successOrder) {
    return <CheckoutSuccess order={successOrder} onNewOrder={() => setSuccessOrder(null)} />;
  }

  const busy = processing || isSubmitting;

  return (
    <div className="relative pb-20">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -right-32 top-0 size-[420px] rounded-full bg-[radial-gradient(circle,rgba(213,176,106,0.2),transparent_65%)]" />
        <div className="absolute -left-40 top-[45%] size-[460px] rounded-full bg-[radial-gradient(circle,rgba(163,44,78,0.08),transparent_65%)]" />
      </div>

      <div className="wrap pt-8 md:pt-11">
        <Link
          href="/constructor"
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-cocoa-soft transition-colors hover:text-berry"
        >
          <ArrowLeft className="size-4" />
          Вернуться в конструктор
        </Link>

        <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Оформление заказа</p>
            <h1 className="mt-3 font-display text-[36px] leading-[1.04] tracking-[-0.02em] text-cocoa sm:text-[46px]">
              Осталось выбрать день и время
            </h1>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-cocoa-soft">
              Заполните контакты — кондитер подтвердит заказ звонком или сообщением.
              Сейчас сайт работает в демо-режиме: оплата не списывается, заказ сохраняется в браузере.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-cocoa/12 bg-paper/70 px-4 py-2 text-[12.5px] font-medium text-cocoa-soft">
            <ShieldCheck className="size-4 text-[#5c8a5f]" />
            Без предоплаты · Отмена бесплатно за 24 часа
          </div>
        </div>

        <form
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_400px] xl:gap-8"
        >
          <div className="min-w-0 space-y-5">
            {/* Шаг 1. Контакты */}
            <SectionCard
              step="Шаг 01"
              title="Контактные данные"
              subtitle="Позвоним только по делу: подтвердить заказ и уточнить детали доставки."
              icon={<User className="size-5" />}
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <Label htmlFor="checkout-name">Имя и фамилия</Label>
                  <Input
                    id="checkout-name"
                    autoComplete="name"
                    placeholder="Анна Смирнова"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "checkout-name-error" : undefined}
                    {...register("name")}
                  />
                  <FieldError id="checkout-name-error" message={errors.name?.message} />
                </div>
                <div>
                  <Label htmlFor="checkout-phone">Телефон</Label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-cocoa-mute" />
                    <Input
                      id="checkout-phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="+7 (999) 123-45-67"
                      className="pl-11"
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? "checkout-phone-error" : undefined}
                      value={phoneValue}
                      onChange={(event) =>
                        setValue("phone", formatPhoneInput(event.target.value), {
                          shouldValidate: true,
                          shouldDirty: true,
                        })
                      }
                      onFocus={() => {
                        if (!phoneValue) {
                          setValue("phone", "+7", { shouldValidate: false });
                        }
                      }}
                      onBlur={() => {
                        if (phoneValue && !isValidPhone(phoneValue)) {
                          setValue("phone", phoneValue, { shouldValidate: true });
                        }
                      }}
                    />
                  </div>
                  <FieldError id="checkout-phone-error" message={errors.phone?.message} />
                </div>
              </div>
            </SectionCard>

            {/* Шаг 2. Получение */}
            <SectionCard
              step="Шаг 02"
              title="Дата и способ получения"
              subtitle={
                config.urgency === "express"
                  ? "Срочный заказ: готовим за 24 часа, поэтому самая ранняя дата — завтра."
                  : "Стандартный заказ: готовим 48 часов, поэтому самая ранняя дата — послезавтра."
              }
              icon={<CalendarDays className="size-5" />}
            >
              {/* Способ */}
              <fieldset>
                <legend className="mb-3 text-[13px] font-semibold text-cocoa">Способ получения</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label
                    className={cn(
                      "relative flex cursor-pointer items-start gap-3.5 rounded-[20px] border p-4 transition-all duration-200",
                      method === "delivery"
                        ? "border-berry bg-[#fdf6f3] shadow-[0_14px_30px_-24px_rgba(163,44,78,0.7)] ring-1 ring-berry/55"
                        : "border-cocoa/12 bg-paper/70 hover:border-cocoa/30",
                    )}
                  >
                    <input type="radio" value="delivery" className="peer sr-only" {...register("method")} />
                    <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", method === "delivery" ? "bg-berry text-paper" : "bg-sand text-cocoa-soft")}>
                      <Truck className="size-[18px]" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-cocoa">Курьером по Москве</span>
                        <span className={cn("grid size-5 place-items-center rounded-full border-2", method === "delivery" ? "border-berry bg-berry text-paper" : "border-cocoa/20 text-transparent")}>
                          <Check className="size-3" strokeWidth={3} />
                        </span>
                      </span>
                      <span className="mt-1 block text-[12.5px] leading-relaxed text-cocoa-soft">
                        В термобоксе, в пределах МКАД. {breakdown.subtotal >= 5000 ? "Бесплатно для вашего заказа." : "490 ₽, от 5 000 ₽ — бесплатно."}
                      </span>
                    </span>
                  </label>

                  <label
                    className={cn(
                      "relative flex cursor-pointer items-start gap-3.5 rounded-[20px] border p-4 transition-all duration-200",
                      method === "pickup"
                        ? "border-berry bg-[#fdf6f3] shadow-[0_14px_30px_-24px_rgba(163,44,78,0.7)] ring-1 ring-berry/55"
                        : "border-cocoa/12 bg-paper/70 hover:border-cocoa/30",
                    )}
                  >
                    <input type="radio" value="pickup" className="peer sr-only" {...register("method")} />
                    <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", method === "pickup" ? "bg-berry text-paper" : "bg-sand text-cocoa-soft")}>
                      <Store className="size-[18px]" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-cocoa">Самовывоз</span>
                        <span className={cn("grid size-5 place-items-center rounded-full border-2", method === "pickup" ? "border-berry bg-berry text-paper" : "border-cocoa/20 text-transparent")}>
                          <Check className="size-3" strokeWidth={3} />
                        </span>
                      </span>
                      <span className="mt-1 block text-[12.5px] leading-relaxed text-cocoa-soft">
                        {BRAND.addressShort} · бесплатно, {BRAND.pickupHours.toLowerCase()}
                      </span>
                    </span>
                  </label>
                </div>
              </fieldset>

              {method === "delivery" ? (
                <div className="mt-5">
                  <Label htmlFor="checkout-address">Адрес доставки</Label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-cocoa-mute" />
                    <Input
                      id="checkout-address"
                      autoComplete="street-address"
                      placeholder="Москва, ул. Малая Бронная, 12, кв. 45"
                      className="pl-11"
                      aria-invalid={Boolean(errors.address)}
                      aria-describedby={errors.address ? "checkout-address-error" : "checkout-address-hint"}
                      {...register("address")}
                    />
                  </div>
                  <FieldError id="checkout-address-error" message={errors.address?.message} />
                  {!errors.address && (
                    <p id="checkout-address-hint" className="mt-1.5 text-[12px] text-cocoa-mute">
                      Доставляем в пределах МКАД. Курьер привезёт торт в выбранный интервал и передаст лично в руки.
                    </p>
                  )}
                </div>
              ) : (
                <div className="mt-5 flex items-start gap-3 rounded-[20px] bg-cream/80 px-4 py-3.5 text-[13px] leading-relaxed text-cocoa-soft">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-berry" />
                  <p>
                    <span className="font-semibold text-cocoa">{BRAND.address}</span>
                    <br />
                    {BRAND.metro}. {BRAND.hours}. {BRAND.pickupHours}. Заказ упакуем в фирменную коробку и термопакет.
                  </p>
                </div>
              )}

              {/* Дата */}
              <fieldset className="mt-6">
                <legend className="mb-3 text-[13px] font-semibold text-cocoa">Дата</legend>
                <div className="flex flex-wrap gap-2">
                  {quickDates.map((iso) => {
                    const active = date === iso;
                    return (
                      <button
                        key={iso}
                        type="button"
                        onClick={() => {
                          setValue("date", iso, { shouldValidate: true, shouldDirty: true });
                          clearErrors("root");
                        }}
                        className={cn(
                          "rounded-full border px-4 py-2 text-[13px] font-semibold transition-all active:scale-95",
                          active
                            ? "border-cocoa bg-cocoa text-paper"
                            : "border-cocoa/15 bg-cream/60 text-cocoa-soft hover:border-cocoa/35 hover:text-cocoa",
                        )}
                      >
                        {shortDate(iso)}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-3 max-w-xs">
                  <Label htmlFor="checkout-date" className="sr-only">
                    Дата доставки или самовывоза
                  </Label>
                  <Input
                    id="checkout-date"
                    type="date"
                    min={minDateIso}
                    max={maxDateIso}
                    value={date}
                    aria-invalid={Boolean(errors.date)}
                    aria-describedby={errors.date ? "checkout-date-error" : "checkout-date-hint"}
                    onChange={(event) => {
                      setValue("date", event.target.value, { shouldValidate: true, shouldDirty: true });
                      clearErrors("root");
                    }}
                    className="[color-scheme:light]"
                  />
                  <FieldError id="checkout-date-error" message={errors.date?.message} />
                  {date && !errors.date && (
                    <p id="checkout-date-hint" className="mt-1.5 flex items-center gap-1.5 text-[12.5px] text-cocoa-soft">
                      <CalendarDays className="size-3.5 text-berry" />
                      {formatDateWithWeekday(date)}
                    </p>
                  )}
                </div>
              </fieldset>

              {/* Время */}
              <fieldset className="mt-6">
                <legend className="mb-3 flex items-center gap-1.5 text-[13px] font-semibold text-cocoa">
                  <Clock className="size-3.5 text-berry" />
                  Интервал {method === "delivery" ? "доставки" : "самовывоза"}
                </legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                  {TIME_SLOTS.map((slot) => {
                    const active = time === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => {
                          setValue("time", slot, { shouldValidate: true, shouldDirty: true });
                          clearErrors("time");
                        }}
                        aria-pressed={active}
                        className={cn(
                          "h-11 rounded-2xl border text-[13px] font-semibold tabular-nums transition-all active:scale-95",
                          active
                            ? "border-berry bg-berry text-paper shadow-[0_12px_24px_-16px_rgba(163,44,78,0.9)]"
                            : "border-cocoa/12 bg-paper/70 text-cocoa-soft hover:border-cocoa/35 hover:text-cocoa",
                        )}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
                <FieldError id="checkout-time-error" message={errors.time?.message} />
              </fieldset>
            </SectionCard>

            {/* Шаг 3. Оплата */}
            <SectionCard
              step="Шаг 03"
              title="Способ оплаты"
              subtitle="Оплата происходит после подтверждения заказа кондитером. Сейчас — демо-режим, деньги не списываются."
              icon={<CreditCard className="size-5" />}
            >
              <fieldset>
                <legend className="sr-only">Способ оплаты</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label
                    className={cn(
                      "relative flex cursor-pointer items-start gap-3.5 rounded-[20px] border p-4 transition-all duration-200",
                      payment === "online"
                        ? "border-berry bg-[#fdf6f3] ring-1 ring-berry/55"
                        : "border-cocoa/12 bg-paper/70 hover:border-cocoa/30",
                    )}
                  >
                    <input type="radio" value="online" className="peer sr-only" {...register("payment")} />
                    <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", payment === "online" ? "bg-berry text-paper" : "bg-sand text-cocoa-soft")}>
                      <CreditCard className="size-[18px]" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-cocoa">Онлайн на сайте</span>
                        <span className={cn("grid size-5 place-items-center rounded-full border-2", payment === "online" ? "border-berry bg-berry text-paper" : "border-cocoa/20 text-transparent")}>
                          <Check className="size-3" strokeWidth={3} />
                        </span>
                      </span>
                      <span className="mt-1 block text-[12.5px] leading-relaxed text-cocoa-soft">
                        Пришлём ссылку на оплату после подтверждения. Карта, СБП или рассрочка.
                      </span>
                    </span>
                  </label>

                  <label
                    className={cn(
                      "relative flex cursor-pointer items-start gap-3.5 rounded-[20px] border p-4 transition-all duration-200",
                      payment === "cash"
                        ? "border-berry bg-[#fdf6f3] ring-1 ring-berry/55"
                        : "border-cocoa/12 bg-paper/70 hover:border-cocoa/30",
                    )}
                  >
                    <input type="radio" value="cash" className="peer sr-only" {...register("payment")} />
                    <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", payment === "cash" ? "bg-berry text-paper" : "bg-sand text-cocoa-soft")}>
                      <Banknote className="size-[18px]" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-cocoa">При получении</span>
                        <span className={cn("grid size-5 place-items-center rounded-full border-2", payment === "cash" ? "border-berry bg-berry text-paper" : "border-cocoa/20 text-transparent")}>
                          <Check className="size-3" strokeWidth={3} />
                        </span>
                      </span>
                      <span className="mt-1 block text-[12.5px] leading-relaxed text-cocoa-soft">
                        Наличными или картой курьеру либо в кондитерской при самовывозе.
                      </span>
                    </span>
                  </label>
                </div>
              </fieldset>

              <div className="mt-5">
                <Label htmlFor="checkout-comment">Комментарий к заказу</Label>
                <Textarea
                  id="checkout-comment"
                  rows={3}
                  maxLength={400}
                  placeholder="Пожелания по надписи, аллергии, номер квартиры, домофон или удобное время звонка…"
                  aria-invalid={Boolean(errors.comment)}
                  {...register("comment")}
                />
                <FieldError id="checkout-comment-error" message={errors.comment?.message} />
              </div>

              {/* Согласие */}
              <div className="mt-6">
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    className="peer sr-only"
                    {...register("agree")}
                  />
                  <span
                    className={cn(
                      "mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border-2 transition-colors",
                      agree
                        ? "border-berry bg-berry text-paper"
                        : errors.agree
                          ? "border-[#b23a3a] text-transparent"
                          : "border-cocoa/25 text-transparent peer-focus-visible:ring-2 peer-focus-visible:ring-berry/40",
                    )}
                  >
                    <Check className="size-3.5" strokeWidth={3} />
                  </span>
                  <span className="text-[13px] leading-relaxed text-cocoa-soft">
                    Согласен с{" "}
                    <Link href="/privacy" target="_blank" className="font-semibold text-cocoa underline decoration-cocoa/30 underline-offset-2 hover:text-berry">
                      политикой обработки персональных данных
                    </Link>{" "}
                    и условиями оформления заказа.
                  </span>
                </label>
                <FieldError id="checkout-agree-error" message={errors.agree?.message} />
              </div>
            </SectionCard>

            {errors.root?.message && (
              <div role="alert" className="flex items-start gap-3 rounded-[22px] border border-[#e4b7b9] bg-[#fbeceb] px-5 py-4 text-[13.5px] text-[#8a2a30]">
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                {errors.root.message}
              </div>
            )}
          </div>

          {/* Сводка заказа */}
          <aside className="min-w-0 lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-[28px] border border-cocoa/10 bg-paper shadow-card">
              {/* Превью */}
              <div className="relative overflow-hidden bg-[radial-gradient(110%_90%_at_50%_10%,#fdf8f1_0%,#f4e8da_50%,#e8d3c0_100%)] px-6 pb-2 pt-6">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-berry">Ваш заказ</p>
                  <span className="rounded-full border border-white/70 bg-white/65 px-3 py-1 text-[11.5px] font-semibold text-cocoa-soft backdrop-blur">
                    {config.urgency === "express" ? "Срочно · 24 ч" : "Стандарт · 48 ч"}
                  </span>
                </div>
                <div className="mx-auto mt-1 w-[74%] max-w-[260px]">
                  <CakeArt config={config} title="Ваш торт" />
                </div>
              </div>

              <div className="p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-[23px] leading-tight text-cocoa">
                      {config.tiers} {config.tiers === 1 ? "ярус" : "яруса"} · {sizeObj.diameter} см
                    </h2>
                    <p className="mt-1 text-[12.5px] text-cocoa-mute">
                      ≈ {breakdown.weightKg.toFixed(1).replace(".", ",")} кг · ≈ {breakdown.portions} порций
                    </p>
                  </div>
                  <Link
                    href="/constructor"
                    className="inline-flex shrink-0 items-center gap-1 rounded-full border border-cocoa/15 px-3 py-1.5 text-[12px] font-semibold text-cocoa-soft transition-colors hover:border-cocoa/35 hover:text-cocoa"
                  >
                    <Pencil className="size-3" />
                    Изменить
                  </Link>
                </div>

                <dl className="mt-4 space-y-2 border-t border-cocoa/10 pt-4">
                  {summaryEntries
                    .filter((entry) => entry.label !== "Размер")
                    .map((entry) => (
                      <div key={entry.label} className="flex items-baseline justify-between gap-3 text-[12.5px]">
                        <dt className="shrink-0 text-cocoa-mute">{entry.label}</dt>
                        <dd className="truncate text-right font-medium text-cocoa" title={entry.value}>
                          {entry.value}
                        </dd>
                      </div>
                    ))}
                </dl>

                <details className="group mt-4 rounded-2xl border border-cocoa/10 bg-cream/60">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-[12.5px] font-semibold text-cocoa-soft transition-colors hover:text-cocoa [&::-webkit-details-marker]:hidden">
                    Расчёт стоимости
                    <span className="text-cocoa-mute transition-transform group-open:rotate-180">▾</span>
                  </summary>
                  <ul className="space-y-2 border-t border-cocoa/10 px-4 py-3">
                    {breakdown.lines.map((line) => (
                      <li key={line.label} className="flex items-baseline justify-between gap-3 text-[12.5px]">
                        <span className="text-cocoa-soft">{line.label}</span>
                        <span className="shrink-0 font-medium tabular-nums text-cocoa">{formatPrice(line.amount)}</span>
                      </li>
                    ))}
                  </ul>
                </details>

                <div className="mt-4 space-y-2 border-t border-cocoa/10 pt-4 text-[13.5px]">
                  <div className="flex items-center justify-between gap-3 text-cocoa-soft">
                    <span>Торт</span>
                    <span className="font-medium tabular-nums text-cocoa">{formatPrice(breakdown.subtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3 text-cocoa-soft">
                    <span>{method === "pickup" ? "Самовывоз" : "Доставка курьером"}</span>
                    <span className={cn("font-medium tabular-nums", deliveryFee === 0 ? "text-[#4e7a52]" : "text-cocoa")}>
                      {deliveryFee === 0 ? "Бесплатно" : formatPrice(deliveryFee)}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-end justify-between gap-3 border-t border-cocoa/12 pt-4">
                  <div>
                    <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-cocoa-mute">К оплате</p>
                    {method === "delivery" && deliveryFee === 0 && breakdown.subtotal < 5000 && (
                      <p className="mt-0.5 text-[11.5px] text-cocoa-mute">Доставка бесплатна от 5 000 ₽</p>
                    )}
                  </div>
                  <p className="font-display text-[34px] leading-none text-cocoa" aria-live="polite">
                    {formatPrice(total)}
                  </p>
                </div>

                <Button type="submit" size="lg" disabled={busy} className="mt-5 h-14 w-full text-[15px]">
                  {busy ? (
                    <>
                      <LoaderCircle className="size-[18px] animate-spin" />
                      {payment === "online" ? "Обрабатываем оплату…" : "Оформляем заказ…"}
                    </>
                  ) : (
                    <>
                      {payment === "online" ? "Оплатить и оформить" : "Оформить заказ"}
                      <ArrowRight className="size-[18px]" />
                    </>
                  )}
                </Button>

                <ul className="mt-4 space-y-2 text-[12px] leading-snug text-cocoa-mute">
                  <li className="flex items-start gap-2">
                    <ShieldCheck className="mt-px size-3.5 shrink-0 text-[#5c8a5f]" />
                    Демо-оплата: деньги не списываются, данные карты не запрашиваются.
                  </li>
                  <li className="flex items-start gap-2">
                    <Clock className="mt-px size-3.5 shrink-0 text-berry" />
                    Кондитер свяжется в течение 15 минут в рабочее время ({BRAND.hours.toLowerCase()}).
                  </li>
                </ul>
              </div>
            </div>

            <p className="mt-4 text-center text-[12px] leading-relaxed text-cocoa-mute">
              Нужна помощь с заказом?{" "}
              <a href={`tel:${BRAND.phoneHref}`} className="font-semibold text-cocoa underline decoration-cocoa/25 underline-offset-2 hover:text-berry">
                {BRAND.phoneDisplay}
              </a>
            </p>
          </aside>
        </form>
      </div>
    </div>
  );
}

/* ------------------------------ Экран успеха ------------------------------ */

function CheckoutSuccess({
  order,
  onNewOrder,
}: {
  order: Order;
  onNewOrder: () => void;
}) {
  const router = useRouter();
  const sizeObj = SIZE_BY_ID[order.config.size];
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div className="relative overflow-hidden pb-24">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-[-160px] size-[640px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(213,176,106,0.3),transparent_62%)]" />
        <div className="absolute -left-32 top-1/3 size-[420px] rounded-full bg-[radial-gradient(circle,rgba(163,44,78,0.1),transparent_65%)]" />
        <div className="absolute -right-32 top-1/2 size-[420px] rounded-full bg-[radial-gradient(circle,rgba(163,44,78,0.08),transparent_65%)]" />
      </div>

      <div className="wrap pt-10 md:pt-14">
        <div className="mx-auto max-w-2xl text-center">
          <div className="relative mx-auto grid size-20 place-items-center rounded-full bg-berry text-paper shadow-[0_20px_44px_-18px_rgba(163,44,78,0.75)]">
            <Check className="size-9" strokeWidth={2.4} />
            <span className="absolute -right-2 -top-1 grid size-8 place-items-center rounded-full bg-gold text-cocoa shadow-sm">
              <PartyPopper className="size-4" />
            </span>
          </div>

          <p className="eyebrow mt-7">Заказ оформлен</p>
          <h1 className="mt-3 font-display text-[38px] leading-[1.05] tracking-[-0.02em] text-cocoa sm:text-[50px]">
            Спасибо, {order.customer.name.split(" ")[0]}! Торт уже в плане
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-cocoa-soft">
            Мы сохранили заказ и передали его кондитеру. В течение 15 минут в рабочее время
            с вами свяжутся по номеру <span className="whitespace-nowrap font-semibold text-cocoa">{formatPhoneDisplay(order.customer.phone)}</span>,
            чтобы подтвердить детали.
          </p>

          <div className="mx-auto mt-4 inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-cocoa/12 bg-paper/80 px-5 py-2.5 backdrop-blur">
            <span className="text-[12px] font-semibold uppercase tracking-[0.1em] text-cocoa-mute">Номер заказа</span>
            <span className="font-display text-[22px] leading-none tracking-[0.01em] text-berry">{order.id}</span>
          </div>
        </div>

        <div className="mx-auto mt-10 grid max-w-4xl gap-5 lg:grid-cols-[0.9fr_1.1fr]">
          {/* Превью торта */}
          <div className="relative overflow-hidden rounded-[30px] border border-cocoa/10 bg-[radial-gradient(110%_90%_at_50%_10%,#fdf8f1_0%,#f4e8da_50%,#e7d1bd_100%)] p-6 shadow-soft">
            <div className="mx-auto w-[80%] max-w-[280px] animate-[pop_600ms_cubic-bezier(0.22,1,0.36,1)]">
              <CakeArt config={order.config} title="Ваш заказ" />
            </div>
            <p className="mt-2 text-center font-display text-[22px] leading-tight text-cocoa">
              {order.config.tiers} {order.config.tiers === 1 ? "ярус" : "яруса"} · {sizeObj.diameter} см
            </p>
            <p className="mt-1 text-center text-[12.5px] text-cocoa-mute">
              {order.config.urgency === "express" ? "Срочный заказ · 24 часа" : "Стандартный заказ · 48 часов"}
            </p>
          </div>

          {/* Детали */}
          <div className="rounded-[30px] border border-cocoa/10 bg-paper p-6 shadow-card sm:p-7">
            <dl className="space-y-3.5">
              <div className="flex items-start justify-between gap-4 border-b border-cocoa/10 pb-3.5">
                <dt className="flex items-center gap-2 text-[13px] text-cocoa-mute">
                  <CalendarDays className="size-4" /> Дата и время
                </dt>
                <dd className="text-right text-[13.5px] font-semibold text-cocoa">
                  {formatDateLong(order.delivery.date)}, {order.delivery.time}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4 border-b border-cocoa/10 pb-3.5">
                <dt className="flex items-center gap-2 text-[13px] text-cocoa-mute">
                  {order.delivery.method === "delivery" ? <Truck className="size-4" /> : <Store className="size-4" />}
                  Получение
                </dt>
                <dd className="max-w-[62%] text-right text-[13.5px] font-semibold text-cocoa">
                  {order.delivery.method === "delivery" ? (
                    <>
                      Курьером
                      <span className="mt-0.5 block text-[12.5px] font-normal text-cocoa-soft">{order.delivery.address}</span>
                    </>
                  ) : (
                    <>
                      Самовывоз
                      <span className="mt-0.5 block text-[12.5px] font-normal text-cocoa-soft">{BRAND.address}</span>
                    </>
                  )}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4 border-b border-cocoa/10 pb-3.5">
                <dt className="flex items-center gap-2 text-[13px] text-cocoa-mute">
                  <CreditCard className="size-4" /> Оплата
                </dt>
                <dd className="text-right text-[13.5px] font-semibold text-cocoa">
                  {order.payment === "online" ? "Онлайн на сайте (демо)" : "При получении"}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="flex items-center gap-2 text-[13px] text-cocoa-mute">
                  <ShoppingBag className="size-4" /> Сумма заказа
                </dt>
                <dd className="text-right font-display text-[28px] leading-none text-cocoa">
                  {formatPrice(order.total)}
                  <span className="mt-1 block text-[11.5px] font-sans font-normal text-cocoa-mute">
                    торт {formatPrice(order.subtotal)}
                    {order.deliveryFee > 0 ? ` + доставка ${formatPrice(order.deliveryFee)}` : " · доставка бесплатно"}
                  </span>
                </dd>
              </div>
            </dl>

            {order.comment && (
              <div className="mt-5 rounded-2xl bg-cream/80 px-4 py-3 text-[13px] leading-relaxed text-cocoa-soft">
                <span className="font-semibold text-cocoa">Комментарий: </span>
                {order.comment}
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowDetails((value) => !value)}
              className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-berry underline decoration-berry/30 underline-offset-4 transition-colors hover:decoration-berry"
              aria-expanded={showDetails}
            >
              {showDetails ? "Скрыть состав заказа" : "Показать состав и расчёт"}
            </button>
            {showDetails && (
              <ul className="mt-3 space-y-2 rounded-2xl border border-cocoa/10 bg-cream/50 p-4">
                {order.lines.map((line) => (
                  <li key={line.label} className="flex items-baseline justify-between gap-3 text-[12.5px]">
                    <span className="text-cocoa-soft">{line.label}</span>
                    <span className="shrink-0 font-medium tabular-nums text-cocoa">{formatPrice(line.amount)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="mx-auto mt-8 flex max-w-4xl flex-col items-center justify-center gap-3 sm:flex-row">
          <Button asChild size="lg" className="h-13 w-full px-7 sm:w-auto">
            <Link href={`/order?id=${encodeURIComponent(order.id)}`}>
              Открыть страницу заказа
              <ArrowRight className="size-[18px]" />
            </Link>
          </Button>
          <Button variant="outline" size="lg" className="h-13 w-full px-6 sm:w-auto" onClick={() => router.push("/catalog")}>
            Вернуться в каталог
          </Button>
          <Button variant="ghost" size="lg" className="h-13 w-full px-6 sm:w-auto" onClick={onNewOrder}>
            Оформить ещё один
          </Button>
        </div>

        <p className="mx-auto mt-7 max-w-lg text-center text-[12.5px] leading-relaxed text-cocoa-mute">
          Это демо-заказ: он сохранён только в вашем браузере и виден в{" "}
          <Link href="/admin" className="font-semibold text-cocoa underline decoration-cocoa/25 underline-offset-2 hover:text-berry">
            панели кондитера
          </Link>
          . Мы не списали деньги и не отправили SMS.
        </p>
      </div>
    </div>
  );
}
