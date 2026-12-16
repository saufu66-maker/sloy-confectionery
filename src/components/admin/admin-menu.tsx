"use client";

import { useMemo, useState } from "react";
import { Award, CakeSlice, Check, RotateCcw, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { swatchGradient } from "@/lib/colors";
import {
  ADMIN_CATEGORIES,
  formatPrice,
  getCategoryOptions,
  getMenu,
  optionKey,
} from "@/lib/pricing";
import type { MenuOption, OptionCategory } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useOrdersStore } from "@/store/orders-store";

function PriceInput({
  value,
  basePrice,
  disabled,
  onCommit,
  label,
}: {
  value: number;
  basePrice: number;
  disabled?: boolean;
  onCommit: (next: number) => void;
  label: string;
}) {
  const [text, setText] = useState(String(value));

  const commit = () => {
    const parsed = Number(text.replace(/\s/g, "").replace(",", "."));
    if (!Number.isFinite(parsed) || parsed < 0) {
      toast.error("Введите цену числом — например, 1200");
      setText(String(value));
      return;
    }
    const rounded = Math.round(parsed / 10) * 10;
    if (rounded !== parsed) {
      toast.info("Цены в меню кратны 10 ₽ — округлили значение");
    }
    if (rounded > 100000) {
      toast.error("Слишком большая цена — максимум 100 000 ₽");
      setText(String(value));
      return;
    }
    setText(String(rounded));
    if (rounded !== value) onCommit(rounded);
  };

  return (
    <div>
      <label className="relative block">
        <span className="sr-only">{label}</span>
        <input
          type="text"
          inputMode="numeric"
          value={text}
          disabled={disabled}
          onChange={(event) => setText(event.target.value.replace(/[^\d\s]/g, ""))}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              event.currentTarget.blur();
            }
            if (event.key === "Escape") {
              setText(String(value));
              event.currentTarget.blur();
            }
          }}
          className={cn(
            "h-11 w-full rounded-2xl border bg-paper pr-9 pl-3.5 text-right text-[14px] font-semibold tabular-nums text-cocoa outline-none transition-colors focus:border-berry focus:ring-4 focus:ring-berry/10 disabled:opacity-50",
            value !== basePrice ? "border-berry/50 bg-[#fdf6f3]" : "border-cocoa/15 hover:border-cocoa/30",
          )}
        />
        <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[13px] font-medium text-cocoa-mute">
          ₽
        </span>
      </label>
      <p className="mt-1 text-right text-[11px] text-cocoa-mute">
        {value !== basePrice ? (
          <>
            базовая <span className="line-through">{formatPrice(basePrice)}</span>
          </>
        ) : (
          "базовая цена"
        )}
      </p>
    </div>
  );
}

function isColored(option: MenuOption): option is MenuOption & { color: string } {
  return typeof (option as { color?: unknown }).color === "string";
}

export function AdminMenu() {
  const hydrated = useOrdersStore((state) => state.hydrated);
  const overrides = useOrdersStore((state) => state.overrides);
  const setOverride = useOrdersStore((state) => state.setOverride);
  const resetOverride = useOrdersStore((state) => state.resetOverride);
  const resetAllOverrides = useOrdersStore((state) => state.resetAllOverrides);
  const [category, setCategory] = useState<OptionCategory>(ADMIN_CATEGORIES[0].id);
  const [confirmResetAll, setConfirmResetAll] = useState(false);

  const effectiveMenu = useMemo(() => getMenu(overrides), [overrides]);
  const baseMenu = useMemo(() => getMenu({}), []);
  const options = useMemo(() => getCategoryOptions(effectiveMenu, category), [effectiveMenu, category]);
  const baseOptions = useMemo(() => getCategoryOptions(baseMenu, category), [baseMenu, category]);
  const activeMeta = ADMIN_CATEGORIES.find((item) => item.id === category) ?? ADMIN_CATEGORIES[0];

  const overrideCount = Object.keys(overrides).length;
  const categoryOverrideCount = (cat: OptionCategory) =>
    getCategoryOptions(baseMenu, cat).filter((option) => {
      const item = overrides[optionKey(cat, option.id)];
      return Boolean(item && (item.price !== undefined || item.available !== undefined));
    }).length;

  const patchOption = (
    option: MenuOption,
    base: MenuOption,
    patch: { price?: number; available?: boolean },
  ) => {
    const key = optionKey(category, option.id);
    const current = overrides[key] ?? {};
    const nextPrice = patch.price !== undefined ? patch.price : current.price;
    const nextAvailable = patch.available !== undefined ? patch.available : current.available;
    const clean: { price?: number; available?: boolean } = {};
    if (nextPrice !== undefined && nextPrice !== base.price) clean.price = nextPrice;
    if (nextAvailable !== undefined && nextAvailable !== base.available) clean.available = nextAvailable;

    resetOverride(category, option.id);
    if (Object.keys(clean).length > 0) {
      setOverride(category, option.id, clean);
    }
  };

  const handleResetAll = () => {
    if (!confirmResetAll) {
      setConfirmResetAll(true);
      window.setTimeout(() => setConfirmResetAll(false), 3500);
      return;
    }
    resetAllOverrides();
    setConfirmResetAll(false);
    toast.success("Все изменения меню сброшены", {
      description: "Цены и наличие вернулись к базовым значениям.",
    });
  };

  if (!hydrated) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="skeleton h-[86px] rounded-[24px]" />
        <div className="skeleton h-[420px] rounded-[28px]" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Пояснение и сброс */}
      <div className="flex flex-col justify-between gap-4 rounded-[24px] border border-cocoa/10 bg-paper p-5 shadow-soft sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-start gap-3.5">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-sand text-berry">
            <Sparkles className="size-5" />
          </span>
          <div>
            <h2 className="font-display text-[22px] leading-tight text-cocoa">Меню и цены конструктора</h2>
            <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-cocoa-soft">
              Меняйте цены и скрывайте позиции — изменения сразу применяются в конструкторе,
              каталоге, на главной странице и при расчёте новых заказов. Позиции «временно нет»
              автоматически заменяются на ближайшую доступную.
            </p>
          </div>
        </div>
        {overrideCount > 0 && (
          <button
            type="button"
            onClick={handleResetAll}
            className={cn(
              "inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full border px-4 text-[13px] font-semibold transition-all active:scale-95",
              confirmResetAll
                ? "border-[#9b2d35] bg-[#9b2d35] text-paper"
                : "border-cocoa/15 bg-cream/70 text-cocoa-soft hover:border-cocoa/35 hover:text-cocoa",
            )}
          >
            {confirmResetAll ? <Check className="size-4" /> : <RotateCcw className="size-4" />}
            {confirmResetAll ? "Нажмите ещё раз, чтобы сбросить" : `Сбросить всё (${overrideCount})`}
          </button>
        )}
      </div>

      {/* Категории */}
      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Категории меню">
        {ADMIN_CATEGORIES.map((item) => {
          const active = item.id === category;
          const count = categoryOverrideCount(item.id);
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCategory(item.id)}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-[13px] font-semibold transition-all duration-200 active:scale-95",
                active
                  ? "border-cocoa bg-cocoa text-paper shadow-[0_12px_24px_-16px_rgba(36,21,18,0.8)]"
                  : "border-cocoa/12 bg-paper/80 text-cocoa-soft hover:border-cocoa/35 hover:text-cocoa",
              )}
            >
              {item.label}
              {count > 0 && (
                <span
                  className={cn(
                    "grid min-w-5 place-items-center rounded-full px-1.5 text-[10.5px] font-bold leading-5",
                    active ? "bg-gold text-cocoa" : "bg-berry/12 text-berry",
                  )}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Список опций */}
      <div className="overflow-hidden rounded-[28px] border border-cocoa/10 bg-paper shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cocoa/10 bg-cream/50 px-5 py-3.5 sm:px-6">
          <p className="text-[12.5px] font-semibold text-cocoa">{activeMeta.label}</p>
          <p className="text-[12px] text-cocoa-mute">{activeMeta.hint}</p>
        </div>

        <ul className="divide-y divide-cocoa/[0.08]">
          {options.map((option) => {
            const base = baseOptions.find((item) => item.id === option.id) ?? option;
            const hasOverride =
              option.price !== base.price || option.available !== base.available;
            return (
              <li
                key={option.id}
                className={cn(
                  "grid gap-4 px-5 py-5 transition-colors sm:px-6 lg:grid-cols-[minmax(0,1fr)_150px_170px_44px] lg:items-center",
                  !option.available && "bg-[#faf5ef]",
                )}
              >
                <div className="flex min-w-0 items-start gap-3.5">
                  {isColored(option) ? (
                    <span
                      aria-hidden="true"
                      className="mt-0.5 size-11 shrink-0 rounded-full shadow-[inset_0_-6px_12px_rgba(36,21,18,0.16),inset_0_4px_8px_rgba(255,255,255,0.35)] ring-1 ring-cocoa/10"
                      style={{ background: swatchGradient(option.color) }}
                    />
                  ) : (
                    <span className="mt-0.5 grid size-11 shrink-0 place-items-center rounded-2xl bg-sand text-berry">
                      {category === "topper" ? <Award className="size-5" /> : <CakeSlice className="size-5" />}
                    </span>
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className={cn("font-semibold leading-snug text-cocoa", !option.available && "text-cocoa-mute line-through")}>
                        {option.name}
                      </p>
                      {hasOverride && (
                        <span className="rounded-full bg-berry/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-berry">
                          изменено
                        </span>
                      )}
                      {!option.available && (
                        <span className="rounded-full bg-[#efe6dd] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-cocoa-mute">
                          скрыто
                        </span>
                      )}
                    </div>
                    <p className="mt-1 line-clamp-2 max-w-lg text-[12.5px] leading-relaxed text-cocoa-soft">
                      {option.description}
                    </p>
                  </div>
                </div>

                <div>
                  <PriceInput
                    key={`${option.id}:${option.price}`}
                    label={`Цена: ${option.name}`}
                    value={option.price}
                    basePrice={base.price}
                    onCommit={(next) => patchOption(option, base, { price: next })}
                  />
                </div>

                <div className="flex items-center justify-between gap-3 lg:justify-start">
                  <Switch
                    checked={option.available}
                    onCheckedChange={(checked) => patchOption(option, base, { available: checked })}
                    aria-label={`${option.name}: ${option.available ? "доступно" : "недоступно"}`}
                  />
                  <span className="text-[12.5px] font-medium text-cocoa-soft">
                    {option.available ? "В наличии" : "Временно нет"}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={!hasOverride}
                  onClick={() => {
                    resetOverride(category, option.id);
                    toast(`«${option.name}»: значения сброшены`);
                  }}
                  aria-label={`Сбросить изменения для «${option.name}»`}
                  title="Сбросить изменения"
                  className="grid size-10 place-items-center justify-self-end rounded-full border border-cocoa/12 text-cocoa-soft transition-colors hover:border-cocoa/35 hover:text-cocoa disabled:pointer-events-none disabled:opacity-25 lg:justify-self-auto"
                >
                  <RotateCcw className="size-4" />
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <p className="px-1 text-[12px] leading-relaxed text-cocoa-mute">
        Цены бисквитов, начинок, кремов и покрытий умножаются на коэффициент ярусов
        (1 ярус — ×1, 2 яруса — ×1,35, 3 яруса — ×1,7) и округляются до 10 ₽. Декор и топперы
        добавляются к стоимости фиксированно. Изменения хранятся в этом браузере.
      </p>
    </div>
  );
}
