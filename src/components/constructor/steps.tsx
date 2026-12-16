"use client";

import { useMemo, useRef, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  Cherry,
  Cloud,
  Cookie,
  Feather,
  Flower2,
  Gift,
  Grape,
  Minus,
  Plus,
  ShieldCheck,
  Sparkles,
  Timer,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { OptionCard, StepHeading } from "@/components/constructor/option-card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { swatchGradient } from "@/lib/colors";
import { INSCRIPTION_IDEAS } from "@/lib/content";
import {
  CANDLE_PRICE,
  DECOR_LIMIT,
  EXPRESS_MIN,
  EXTRA_TIER,
  INSCRIPTION_MAX_LENGTH,
  INSCRIPTION_PRICE,
  MAX_CANDLES,
  SIZE_BASE,
  SIZES,
  SIZE_BY_ID,
} from "@/lib/menu";
import {
  calculatePrice,
  filterValidDecor,
  formatPrice,
  getConfigSummaryEntries,
  getDecorConstraint,
  pluralTiers,
  pluralTiersGenitive,
  round10,
} from "@/lib/pricing";
import type { CakeConfig, DecorKind, DecorOption, SizeId, TierCount } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useConstructorStore } from "@/store/constructor-store";
import { useSafeConstructor } from "@/store/use-safe-constructor";

/* ------------------------------ Шаг 1. Размер ------------------------------ */

const SIZE_DOT: Record<SizeId, number> = { s: 34, m: 44, l: 54 };

export function StepSize() {
  const { raw, menu, breakdown } = useSafeConstructor();
  const setSize = useConstructorStore((state) => state.setSize);
  const setTiers = useConstructorStore((state) => state.setTiers);
  const sizeObj = SIZE_BY_ID[raw.size];
  const maxTiers = sizeObj.maxTiers;
  const extraTierPrice = EXTRA_TIER[raw.size];

  const handleSize = (id: SizeId) => {
    if (id === raw.size) return;
    const next = SIZE_BY_ID[id];
    if (raw.tiers > next.maxTiers) {
      toast.info(`Для размера «${next.name}» доступно не более ${next.maxTiers} ${pluralTiersGenitive(next.maxTiers)}`);
    }
    setSize(id);
  };

  const handleTiers = (count: TierCount) => {
    if (count > maxTiers) {
      toast.info(`Для размера «${sizeObj.name}» доступно не более ${maxTiers} ${pluralTiersGenitive(maxTiers)}`);
      return;
    }
    if (count === raw.tiers) return;
    const removed = raw.decor.filter((kind) => !filterValidDecor([kind], count).length);
    if (removed.length) {
      const names = removed
        .map((kind) => menu.decors.find((item) => item.kind === kind)?.name ?? kind)
        .join(", ");
      toast.info(`Убрали из декора: ${names}. ${count === 1 ? "Этот декор доступен от двух ярусов." : "Этот декор доступен только для одного яруса."}`);
    }
    setTiers(count);
  };

  return (
    <>
      <StepHeading
        eyebrow="Шаг 01"
        title="Размер и количество ярусов"
        subtitle="Начните с масштаба праздника. От размера зависит вес, число гостей и то, сколько ярусов поместится."
      />

      <div role="radiogroup" aria-label="Размер торта" className="grid gap-2.5 sm:grid-cols-3 sm:gap-3.5">
        {SIZES.map((size) => {
          const selected = raw.size === size.id;
          return (
            <button
              key={size.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => handleSize(size.id)}
              className={cn(
                "relative flex items-center gap-3 rounded-[22px] border p-3.5 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-berry sm:flex-col sm:items-stretch sm:gap-0 sm:p-5",
                selected
                  ? "border-berry bg-[#fdf6f3] shadow-[0_16px_34px_-24px_rgba(163,44,78,0.7)] ring-1 ring-berry/60"
                  : "border-cocoa/12 bg-paper/70 hover:-translate-y-0.5 hover:border-cocoa/30 hover:bg-paper hover:shadow-soft",
              )}
            >
              <div className="flex shrink-0 items-center justify-center sm:h-14 sm:w-full sm:justify-between">
                <span className="grid size-12 place-items-center sm:size-14" aria-hidden="true">
                  <span
                    className={cn(
                      "rounded-full border-2 border-dashed transition-colors",
                      selected ? "border-berry/50 bg-berry/10" : "border-cocoa/25 bg-sand",
                    )}
                    style={{ width: SIZE_DOT[size.id], height: SIZE_DOT[size.id] }}
                  />
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "hidden size-5 shrink-0 rounded-full border-2 transition-all sm:block",
                    selected ? "border-berry bg-berry shadow-[inset_0_0_0_3px_#fdf6f3]" : "border-cocoa/20",
                  )}
                />
              </div>
              <div className="min-w-0 flex-1 sm:flex-none">
                <p className="font-display text-[18px] leading-none text-cocoa sm:mt-3 sm:text-[23px]">{size.name}</p>
                <p className="mt-1 text-[12px] leading-snug text-cocoa-mute sm:mt-1.5 sm:text-[13px]">
                  {size.diameter} см · {size.portions}
                </p>
                <p
                  className={cn(
                    "mt-1.5 text-[12.5px] font-semibold sm:mt-3 sm:border-t sm:border-cocoa/10 sm:pt-2.5 sm:text-[13.5px]",
                    selected ? "text-berry" : "text-cocoa-soft",
                  )}
                >
                  от {formatPrice(SIZE_BASE[size.id])}
                </p>
              </div>
              <span
                aria-hidden="true"
                className={cn(
                  "size-5 shrink-0 rounded-full border-2 transition-all sm:hidden",
                  selected ? "border-berry bg-berry shadow-[inset_0_0_0_3px_#fdf6f3]" : "border-cocoa/20",
                )}
              />
            </button>
          );
        })}
      </div>

      <div className="mt-8 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h3 className="font-display text-[22px] text-cocoa">Количество ярусов</h3>
          <p className="mt-1 text-[13.5px] text-cocoa-soft">
            Каждый следующий ярус — +{formatPrice(extraTierPrice)} к основе и больше начинки.
          </p>
        </div>
        <span className="rounded-full border border-cocoa/12 bg-paper/70 px-3 py-1.5 text-[12px] font-medium text-cocoa-soft">
          Для «{sizeObj.name}» — до {maxTiers} {pluralTiersGenitive(maxTiers)}
        </span>
      </div>

      <div role="radiogroup" aria-label="Количество ярусов" className="mt-4 grid grid-cols-3 gap-2.5 sm:gap-3.5">
        {([1, 2, 3] as TierCount[]).map((count) => {
          const selected = raw.tiers === count;
          const disabled = count > maxTiers;
          return (
            <button
              key={count}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-disabled={disabled}
              onClick={() => handleTiers(count)}
              className={cn(
                "relative flex flex-col items-center rounded-[22px] border px-3 py-4 text-center transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-berry sm:py-5",
                selected
                  ? "border-berry bg-[#fdf6f3] shadow-[0_16px_34px_-24px_rgba(163,44,78,0.7)] ring-1 ring-berry/60"
                  : "border-cocoa/12 bg-paper/70 hover:-translate-y-0.5 hover:border-cocoa/30 hover:bg-paper",
                disabled && "opacity-50 hover:translate-y-0",
              )}
            >
              <span className="flex h-11 flex-col items-center justify-end gap-[3px]" aria-hidden="true">
                {[2, 1, 0].map((step) => (
                  <span
                    key={step}
                    className={cn(
                      "block h-[7px] rounded-full transition-colors",
                      step < count
                        ? step === count - 1
                          ? selected
                            ? "bg-berry"
                            : "bg-cocoa"
                          : "bg-cocoa/75"
                        : "bg-cocoa/10",
                    )}
                    style={{ width: [30, 22, 14][step] }}
                  />
                ))}
              </span>
              <p className="mt-3 font-semibold text-cocoa">
                {count} {pluralTiers(count)}
              </p>
              <p className={cn("mt-1 text-[12.5px] font-medium", selected ? "text-berry" : "text-cocoa-mute")}>
                {count === 1 ? "Основа" : `+ ${formatPrice(extraTierPrice * (count - 1))}`}
              </p>
              {disabled && <p className="mt-1 text-[11px] text-cocoa-mute">Недоступно</p>}
            </button>
          );
        })}
      </div>

      <dl className="mt-6 grid grid-cols-3 gap-2.5 rounded-[22px] border border-cocoa/10 bg-cream/70 p-4 sm:gap-4 sm:p-5">
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-cocoa-mute">Диаметр</dt>
          <dd className="mt-1 font-display text-[20px] text-cocoa">{sizeObj.diameter} см</dd>
        </div>
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-cocoa-mute">Примерный вес</dt>
          <dd className="mt-1 font-display text-[20px] text-cocoa">
            ≈ {breakdown.weightKg.toFixed(1).replace(".", ",")} кг
          </dd>
        </div>
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-cocoa-mute">Порций</dt>
          <dd className="mt-1 font-display text-[20px] text-cocoa">≈ {breakdown.portions}</dd>
        </div>
      </dl>
    </>
  );
}

/* ------------------------------ Общий рендер ------------------------------- */

function tasteMultiplier(config: CakeConfig): number {
  return 1 + (config.tiers - 1) * 0.35;
}

/* ------------------------------ Шаг 2. Бисквит ----------------------------- */

export function StepSponge() {
  const { config, menu } = useSafeConstructor();
  const update = useConstructorStore((state) => state.update);
  const multiplier = tasteMultiplier(config);

  return (
    <>
      <StepHeading
        eyebrow="Шаг 02"
        title="Выберите бисквит"
        subtitle="Все бисквиты печём сами: на сливочном масле, свежих яйцах и без разрыхлителей-ускорителей."
      />
      <div role="radiogroup" aria-label="Бисквит" className="grid gap-3 sm:grid-cols-2">
        {menu.sponges.map((sponge) => {
          const amount = round10(sponge.price * multiplier);
          return (
            <OptionCard
              key={sponge.id}
              role="radio"
              selected={config.sponge === sponge.id}
              title={sponge.name}
              description={sponge.description}
              swatch={swatchGradient(sponge.color)}
              priceLabel={amount > 0 ? `+ ${formatPrice(amount)}` : "Включено в основу"}
              priceMuted={amount === 0}
              unavailable={!sponge.available}
              onClick={() => {
                if (!sponge.available) {
                  toast.error(`«${sponge.name}» временно недоступен`);
                  return;
                }
                update({ sponge: sponge.id });
              }}
            />
          );
        })}
      </div>
    </>
  );
}

/* ------------------------------ Шаг 3. Начинка ----------------------------- */

export function StepFilling() {
  const { config, menu } = useSafeConstructor();
  const update = useConstructorStore((state) => state.update);
  const multiplier = tasteMultiplier(config);

  return (
    <>
      <StepHeading
        eyebrow="Шаг 03"
        title="Какая начинка внутри?"
        subtitle="Начинка — сердце торта. Мы готовим её небольшими партиями: ягоды, фрукты, орехи и шоколад."
      />
      <div role="radiogroup" aria-label="Начинка" className="grid gap-3 sm:grid-cols-2">
        {menu.fillings.map((filling) => {
          const amount = round10(filling.price * multiplier);
          return (
            <OptionCard
              key={filling.id}
              role="radio"
              selected={config.filling === filling.id}
              title={filling.name}
              description={filling.description}
              swatch={swatchGradient(filling.color, 0.95)}
              badge={filling.tags?.[0]}
              priceLabel={`+ ${formatPrice(amount)}`}
              unavailable={!filling.available}
              onClick={() => {
                if (!filling.available) {
                  toast.error(`«${filling.name}» временно недоступна`);
                  return;
                }
                update({ filling: filling.id });
              }}
            />
          );
        })}
      </div>
    </>
  );
}

/* ------------------------------- Шаг 4. Крем ------------------------------- */

export function StepCream() {
  const { config, menu } = useSafeConstructor();
  const update = useConstructorStore((state) => state.update);
  const multiplier = tasteMultiplier(config);

  return (
    <>
      <StepHeading
        eyebrow="Шаг 04"
        title="Крем между слоями"
        subtitle="Крем влияет на текстуру и сладость. Если сомневаетесь — крем-чиз и маскарпоне самые универсальные."
      />
      <div role="radiogroup" aria-label="Крем" className="grid gap-3 sm:grid-cols-2">
        {menu.creams.map((cream) => {
          const amount = round10(cream.price * multiplier);
          return (
            <OptionCard
              key={cream.id}
              role="radio"
              selected={config.cream === cream.id}
              title={cream.name}
              description={cream.description}
              swatch={swatchGradient(cream.color, 0.72)}
              priceLabel={amount > 0 ? `+ ${formatPrice(amount)}` : "Включено в основу"}
              priceMuted={amount === 0}
              unavailable={!cream.available}
              onClick={() => {
                if (!cream.available) {
                  toast.error(`«${cream.name}» временно недоступен`);
                  return;
                }
                update({ cream: cream.id });
              }}
            />
          );
        })}
      </div>
    </>
  );
}

/* ------------------------------ Шаг 5. Покрытие ----------------------------- */

export function StepCoating() {
  const { config, menu } = useSafeConstructor();
  const update = useConstructorStore((state) => state.update);
  const multiplier = tasteMultiplier(config);

  return (
    <>
      <StepHeading
        eyebrow="Шаг 05"
        title="Покрытие торта"
        subtitle="Бархатный велюр, зеркальная глазурь или ганаш — то, что видно первым и что задаёт настроение."
      />
      <div role="radiogroup" aria-label="Покрытие" className="grid gap-3 sm:grid-cols-2">
        {menu.coatings.map((coating) => {
          const amount = round10(coating.price * multiplier);
          const glossy = coating.roughness < 0.5;
          return (
            <OptionCard
              key={coating.id}
              role="radio"
              selected={config.coating === coating.id}
              title={coating.name}
              description={coating.description}
              swatch={swatchGradient(coating.color, glossy ? 0.95 : 0.5)}
              badge={coating.finish}
              priceLabel={amount > 0 ? `+ ${formatPrice(amount)}` : "Включено в основу"}
              priceMuted={amount === 0}
              unavailable={!coating.available}
              onClick={() => {
                if (!coating.available) {
                  toast.error(`«${coating.name}» временно недоступно`);
                  return;
                }
                update({ coating: coating.id });
              }}
            />
          );
        })}
      </div>
    </>
  );
}

/* ------------------------------- Шаг 6. Декор ------------------------------ */

const DECOR_ICONS: Record<DecorKind, { icon: ReactNode; tone: string }> = {
  berries: { icon: <Cherry className="size-[22px]" />, tone: "bg-berry/10 text-berry" },
  cascade: { icon: <Grape className="size-[22px]" />, tone: "bg-berry/10 text-berry" },
  gold: { icon: <Sparkles className="size-[22px]" />, tone: "bg-gold/25 text-[#8a6524]" },
  flowers: { icon: <Flower2 className="size-[22px]" />, tone: "bg-[#f4dde3] text-berry" },
  shards: { icon: <Feather className="size-[22px]" />, tone: "bg-[#5a3628]/10 text-[#5a3628]" },
  meringue: { icon: <Cloud className="size-[22px]" />, tone: "bg-[#f1e4d2] text-[#a07a4b]" },
  macarons: { icon: <Cookie className="size-[22px]" />, tone: "bg-[#f1d9df] text-[#b05972]" },
  bow: { icon: <Gift className="size-[22px]" />, tone: "bg-[#5a3628]/10 text-[#5a3628]" },
};

export function StepDecor() {
  const { config, raw, menu, overrides } = useSafeConstructor();
  const toggleDecor = useConstructorStore((state) => state.toggleDecor);
  const selectedCount = config.decor.length;
  const limitReached = selectedCount >= DECOR_LIMIT;

  const handleToggle = (decor: DecorOption) => {
    const active = config.decor.includes(decor.kind);
    if (active) {
      toggleDecor(decor.kind, overrides);
      return;
    }
    if (!decor.available) {
      toast.error(`«${decor.name}» временно недоступен`);
      return;
    }
    const constraint = getDecorConstraint(decor, raw.tiers);
    if (constraint) {
      toast.info(constraint);
      return;
    }
    if (limitReached) {
      toast.info("Можно выбрать не более трёх видов декора — снимите один, чтобы добавить новый.");
      return;
    }
    toggleDecor(decor.kind, overrides);
  };

  return (
    <>
      <StepHeading
        eyebrow="Шаг 06"
        title="Декор и акценты"
        subtitle="Соберите композицию из трёх деталей или меньше. Декор сочетается по цвету и материалу — проверено кондитерами."
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cocoa/10 bg-cream/70 px-4 py-3">
        <p className="text-[13px] text-cocoa-soft">
          {limitReached
            ? "Лимит декора достигнут. Снимите один акцент, чтобы выбрать другой."
            : "Можно выбрать до трёх видов декора одновременно."}
        </p>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-bold",
            limitReached ? "bg-berry text-paper" : "bg-paper text-cocoa ring-1 ring-cocoa/10",
          )}
        >
          {selectedCount} / {DECOR_LIMIT}
        </span>
      </div>

      <div role="group" aria-label="Декор торта" className="grid gap-3 sm:grid-cols-2">
        {menu.decors.map((decor) => {
          const active = config.decor.includes(decor.kind);
          const constraint = getDecorConstraint(decor, raw.tiers);
          const meta = DECOR_ICONS[decor.kind];
          const blockedByLimit = !active && limitReached && decor.available && !constraint;
          return (
            <OptionCard
              key={decor.id}
              role="checkbox"
              selected={active}
              title={decor.name}
              description={decor.description}
              icon={meta.icon}
              iconTone={meta.tone}
              priceLabel={`+ ${formatPrice(decor.price)}`}
              unavailable={!decor.available}
              dimmed={!active && (Boolean(constraint) || blockedByLimit)}
              note={!active && constraint ? constraint : undefined}
              onClick={() => handleToggle(decor)}
            />
          );
        })}
      </div>
    </>
  );
}

/* ------------------------------ Шаг 7. Надпись ----------------------------- */

export function StepInscription() {
  const { raw, config } = useSafeConstructor();
  const update = useConstructorStore((state) => state.update);
  const setInscriptionText = useConstructorStore((state) => state.setInscriptionText);
  const inputRef = useRef<HTMLInputElement>(null);
  const enabled = raw.inscription.enabled;
  const text = raw.inscription.text;
  const effective = config.inscription.enabled;
  const trimmed = text.trim();

  const toggle = () => {
    const next = !enabled;
    update({ inscription: { enabled: next, text } });
    if (next) {
      window.setTimeout(() => inputRef.current?.focus(), 80);
    }
  };

  return (
    <>
      <StepHeading
        eyebrow="Шаг 07"
        title="Надпись на торте"
        subtitle="Пара тёплых слов шоколадом на съедобной плашке. До 24 символов — чтобы всё поместилось красиво."
      />

      <div className="rounded-[24px] border border-cocoa/12 bg-paper/70 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-[22px] leading-none text-cocoa">Добавить надпись</h3>
              <span className="rounded-full bg-gold/25 px-2.5 py-1 text-[11.5px] font-bold text-[#7a5a24]">
                + {formatPrice(INSCRIPTION_PRICE)}
              </span>
            </div>
            <p className="mt-2 max-w-md text-[13.5px] leading-relaxed text-cocoa-soft">
              Надпись делаем темперированным шоколадом на белой шоколадной плашке с тонкой золотой окантовкой.
            </p>
          </div>
          <Switch
            checked={enabled}
            onCheckedChange={toggle}
            aria-label="Добавить надпись на торт"
            className="mt-1"
          />
        </div>

        {enabled ? (
          <div className="mt-6 space-y-4">
            <div>
              <div className="flex items-center justify-between">
                <Label htmlFor="cake-inscription">Текст надписи</Label>
                <span className="mb-2 text-[12px] font-medium text-cocoa-mute">
                  {text.length} / {INSCRIPTION_MAX_LENGTH}
                </span>
              </div>
              <Input
                ref={inputRef}
                id="cake-inscription"
                value={text}
                onChange={(event) => setInscriptionText(event.target.value)}
                maxLength={INSCRIPTION_MAX_LENGTH}
                placeholder="Например: С днём рождения!"
                autoComplete="off"
                aria-invalid={!trimmed}
                aria-describedby="inscription-hint"
              />
            </div>

            <div>
              <p className="mb-2 text-[12px] font-semibold uppercase tracking-[0.08em] text-cocoa-mute">
                Или выберите готовый вариант
              </p>
              <div className="flex flex-wrap gap-2">
                {INSCRIPTION_IDEAS.map((idea) => {
                  const active = text === idea;
                  return (
                    <button
                      key={idea}
                      type="button"
                      onClick={() => {
                        update({ inscription: { enabled: true, text: idea } });
                        inputRef.current?.focus();
                      }}
                      className={cn(
                        "rounded-full border px-3.5 py-2 text-[13px] font-medium transition-all active:scale-95",
                        active
                          ? "border-berry bg-berry text-paper"
                          : "border-cocoa/15 bg-cream/70 text-cocoa-soft hover:border-cocoa/35 hover:text-cocoa",
                      )}
                    >
                      {idea}
                    </button>
                  );
                })}
              </div>
            </div>

            <p
              id="inscription-hint"
              className={cn(
                "rounded-xl px-3.5 py-2.5 text-[12.5px] leading-relaxed",
                trimmed
                  ? "bg-[#eef3ea] text-[#44603f]"
                  : "bg-[#f7ead8] text-[#7a5a24]",
              )}
            >
              {trimmed
                ? `Надпись «${trimmed}» появится на торте и уже включена в стоимость.`
                : "Введите текст — пока надпись не добавлена в заказ и не входит в стоимость."}
            </p>
          </div>
        ) : (
          <p className="mt-5 rounded-xl bg-cream/80 px-3.5 py-3 text-[13px] leading-relaxed text-cocoa-soft">
            Без надписи торт останется лаконичным: акцент сделают покрытие, декор и топпер.
            Включите переключатель, если хотите поздравить шоколадом.
          </p>
        )}

        {/* Мини-превью плашки */}
        <div className="mt-6 flex min-h-[112px] items-center justify-center overflow-hidden rounded-[20px] border border-cocoa/10 bg-[radial-gradient(90%_120%_at_50%_0%,#fbf6ef_0%,#efdfce_100%)] px-5 py-6">
          {effective ? (
            <span
              key={trimmed}
              className="max-w-full animate-[pop_360ms_ease-out] truncate rounded-full border border-gold/70 bg-[#fbf4e8] px-6 py-3 font-display text-[19px] text-[#3a221b] shadow-[0_14px_28px_-18px_rgba(36,21,18,0.45)] sm:text-[22px]"
              title={trimmed}
            >
              {trimmed}
            </span>
          ) : (
            <span className="text-center text-[13px] text-cocoa-mute">
              Здесь появится ваша надпись
            </span>
          )}
        </div>
      </div>
    </>
  );
}

/* --------------------------- Шаг 8. Свечи и топпер -------------------------- */

export function StepExtras() {
  const { config, menu } = useSafeConstructor();
  const update = useConstructorStore((state) => state.update);
  const candles = config.candles;
  const candleColors = ["#a32c4e", "#d5b06a", "#f6ead9", "#c18a5a"];

  return (
    <>
      <StepHeading
        eyebrow="Шаг 08"
        title="Свечи и топпер"
        subtitle="Последние штрихи, которые превращают торт в главного героя момента."
      />

      {/* Свечи */}
      <div className="rounded-[24px] border border-cocoa/12 bg-paper/70 p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-display text-[22px] leading-none text-cocoa">Свечи</h3>
            <p className="mt-2 max-w-sm text-[13.5px] leading-relaxed text-cocoa-soft">
              До восьми свечей в пастельных и ягодных тонах. {formatPrice(CANDLE_PRICE)} за свечу.
            </p>
            <div className="mt-4 flex items-end gap-1.5" aria-hidden="true">
              {Array.from({ length: MAX_CANDLES }).map((_, i) => {
                const lit = i < candles;
                return (
                  <span key={i} className={cn("flex flex-col items-center gap-[3px] transition-opacity", lit ? "opacity-100" : "opacity-35")}>
                    <span
                      className={cn(
                        "size-1.5 rounded-full transition-all",
                        lit ? "bg-[#f0a12e] shadow-[0_0_9px_2px_rgba(240,161,46,0.55)]" : "bg-cocoa/25",
                      )}
                    />
                    <span
                      className={cn("h-5 w-[7px] rounded-full transition-colors", lit ? "" : "bg-cocoa/15")}
                      style={lit ? { background: candleColors[i % candleColors.length] } : undefined}
                    />
                  </span>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-center">
            <button
              type="button"
              aria-label="Убрать свечу"
              onClick={() => update({ candles: Math.max(0, candles - 1) })}
              disabled={candles <= 0}
              className="grid size-11 place-items-center rounded-full border border-cocoa/15 bg-paper text-cocoa transition-all hover:border-cocoa/40 active:scale-90 disabled:pointer-events-none disabled:opacity-35"
            >
              <Minus className="size-4" />
            </button>
            <div className="w-20 text-center">
              <p className="font-display text-[30px] leading-none text-cocoa">{candles}</p>
              <p className="mt-1 text-[11.5px] text-cocoa-mute">
                {candles === 0 ? "без свечей" : `${candles} ${candles === 1 ? "свеча" : candles < 5 ? "свечи" : "свечей"}`}
              </p>
              <p className="mt-1 text-[12px] font-semibold text-berry">
                {candles > 0 ? `+ ${formatPrice(candles * CANDLE_PRICE)}` : "0 ₽"}
              </p>
            </div>
            <button
              type="button"
              aria-label="Добавить свечу"
              onClick={() => update({ candles: Math.min(MAX_CANDLES, candles + 1) })}
              disabled={candles >= MAX_CANDLES}
              className="grid size-11 place-items-center rounded-full border border-cocoa/15 bg-paper text-cocoa transition-all hover:border-cocoa/40 active:scale-90 disabled:pointer-events-none disabled:opacity-35"
            >
              <Plus className="size-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Топпер */}
      <div className="mt-8">
        <h3 className="font-display text-[22px] text-cocoa">Топпер</h3>
        <p className="mt-1 text-[13.5px] text-cocoa-soft">
          Объёмная надпись или фигурка на вершине торта. Можно обойтись и без неё.
        </p>
        <div role="radiogroup" aria-label="Топпер" className="mt-4 grid gap-3 sm:grid-cols-2">
          {menu.toppers.map((topper) => {
            const gold = topper.kind !== "none";
            return (
              <OptionCard
                key={topper.id}
                role="radio"
                selected={config.topper === topper.id}
                title={topper.name}
                description={topper.description}
                swatch={
                  gold
                    ? "linear-gradient(135deg, #f2dba2 0%, #d5b06a 55%, #a27d3e 100%)"
                    : "linear-gradient(135deg, #f8f1e7 0%, #e6d7c4 100%)"
                }
                priceLabel={topper.price > 0 ? `+ ${formatPrice(topper.price)}` : "Без доплаты"}
                priceMuted={topper.price === 0}
                unavailable={!topper.available}
                onClick={() => {
                  if (!topper.available) {
                    toast.error(`«${topper.name}» временно недоступен`);
                    return;
                  }
                  update({ topper: topper.id });
                }}
              />
            );
          })}
        </div>
      </div>
    </>
  );
}

/* --------------------------- Шаг 9. Сроки и итог ---------------------------- */

export function StepFinish() {
  const router = useRouter();
  const { config, overrides, breakdown } = useSafeConstructor();
  const update = useConstructorStore((state) => state.update);

  const expressFee = useMemo(
    () => calculatePrice({ ...config, urgency: "express" }, overrides).expressFee,
    [config, overrides],
  );
  const summary = useMemo(
    () => getConfigSummaryEntries(config, overrides),
    [config, overrides],
  );

  return (
    <>
      <StepHeading
        eyebrow="Шаг 09"
        title="Сроки и итоговая стоимость"
        subtitle="Проверьте состав торта и выберите, насколько срочно он нужен. Цена окончательная — доставка рассчитывается на следующем шаге."
      />

      <div role="radiogroup" aria-label="Сроки изготовления" className="grid gap-3 sm:grid-cols-2">
        <OptionCard
          role="radio"
          selected={config.urgency === "standard"}
          title="Стандарт · 48 часов"
          description="Спокойная сборка: бисквиты печём в день доставки, декор собираем утром. Самый вкусный вариант."
          icon={<CalendarDays className="size-[22px]" />}
          iconTone="bg-sand text-berry"
          priceLabel="Включено в стоимость"
          priceMuted
          onClick={() => update({ urgency: "standard" })}
        />
        <OptionCard
          role="radio"
          selected={config.urgency === "express"}
          title="Срочно · 24 часа"
          description="Возьмём заказ в работу вне очереди, если он нужен уже завтра. +25% к стоимости торта."
          icon={<Timer className="size-[22px]" />}
          iconTone="bg-berry/10 text-berry"
          badge="Быстрее"
          priceLabel={`+ ${formatPrice(expressFee)}`}
          onClick={() => update({ urgency: "express" })}
        />
      </div>
      {config.urgency === "standard" && (
        <p className="mt-2.5 text-[12px] leading-relaxed text-cocoa-mute">
          Срочный заказ считается как +25% к стоимости торта, но не менее {formatPrice(EXPRESS_MIN)}. Доступность слота подтвердит кондитер при звонке.
        </p>
      )}

      {/* Состав */}
      <div className="mt-8 rounded-[24px] border border-cocoa/12 bg-paper/70 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-[22px] leading-none text-cocoa">Ваш торт</h3>
          <span className="rounded-full border border-cocoa/12 bg-cream/80 px-3 py-1.5 text-[12px] font-medium text-cocoa-soft">
            ≈ {breakdown.weightKg.toFixed(1).replace(".", ",")} кг · ≈ {breakdown.portions} порций
          </span>
        </div>
        <dl className="mt-5 grid gap-x-8 gap-y-3.5 sm:grid-cols-2">
          {summary.map((entry) => (
            <div key={entry.label} className="flex items-baseline justify-between gap-4 border-b border-cocoa/[0.07] pb-3">
              <dt className="shrink-0 text-[12px] font-semibold uppercase tracking-[0.08em] text-cocoa-mute">
                {entry.label}
              </dt>
              <dd className="text-right text-[13.5px] font-medium leading-snug text-cocoa">{entry.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Расчёт */}
      <div className="mt-4 rounded-[24px] border border-cocoa/12 bg-paper/70 p-5 sm:p-6">
        <h3 className="font-display text-[22px] leading-none text-cocoa">Из чего состоит цена</h3>
        <ul className="mt-5 space-y-3">
          {breakdown.lines.map((line) => (
            <li key={line.label} className="flex items-start justify-between gap-4 text-[14px]">
              <div>
                <p className="text-cocoa">{line.label}</p>
                {line.hint && <p className="mt-0.5 text-[12px] text-cocoa-mute">{line.hint}</p>}
              </div>
              <span className="shrink-0 font-semibold tabular-nums text-cocoa">{formatPrice(line.amount)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-5 flex items-end justify-between gap-4 border-t border-cocoa/12 pt-5">
          <div>
            <p className="font-display text-[22px] leading-none text-cocoa">Итого за торт</p>
            <p className="mt-1.5 text-[12px] text-cocoa-mute">Без стоимости доставки</p>
          </div>
          <p className="font-display text-[34px] leading-none text-berry">{formatPrice(breakdown.subtotal)}</p>
        </div>
        <div className="mt-5 flex items-start gap-3 rounded-2xl bg-cream/80 px-4 py-3 text-[12.5px] leading-relaxed text-cocoa-soft">
          <Truck className="mt-0.5 size-4 shrink-0 text-berry" />
          <p>
            Доставка по Москве — бесплатно при заказе от 5 000 ₽, иначе 490 ₽. Самовывоз с Малой Бронной, 12 — бесплатно. Стоимость доставки увидите при оформлении.
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button size="lg" className="h-13 px-7 text-[15px]" onClick={() => router.push("/checkout")}>
          Перейти к оформлению
          <ArrowRight className="size-[18px]" />
        </Button>
        <p className="flex items-center gap-2 text-[12.5px] leading-snug text-cocoa-mute">
          <ShieldCheck className="size-4 shrink-0 text-[#5c8a5f]" />
          На следующем шаге — дата, доставка и оплата. Данные карты не запрашиваем.
        </p>
      </div>
    </>
  );
}
