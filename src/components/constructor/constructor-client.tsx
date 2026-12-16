"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Dices,
  Redo2,
  RotateCcw,
  Undo2,
} from "lucide-react";
import { toast } from "sonner";
import { CakeViewer } from "@/components/cake/CakeViewer";
import {
  StepCoating,
  StepCream,
  StepDecor,
  StepExtras,
  StepFilling,
  StepFinish,
  StepInscription,
  StepSize,
  StepSponge,
} from "@/components/constructor/steps";
import { STEPS, type StepId } from "@/components/constructor/steps-meta";
import { SavedProjectsDialog } from "@/components/constructor/saved-projects-dialog";
import { SummaryPanel } from "@/components/constructor/summary-panel";
import { Button } from "@/components/ui/button";
import { PRESETS, SIZE_BY_ID } from "@/lib/menu";
import { calculatePrice, formatPrice, pluralTiers } from "@/lib/pricing";
import type { Overrides } from "@/lib/types";
import { cn } from "@/lib/utils";
import { normalizeConfig, useConstructorStore } from "@/store/constructor-store";
import { useOrdersStore } from "@/store/orders-store";

const EMPTY: Overrides = {};

function renderStep(id: StepId) {
  switch (id) {
    case "size":
      return <StepSize />;
    case "sponge":
      return <StepSponge />;
    case "filling":
      return <StepFilling />;
    case "cream":
      return <StepCream />;
    case "coating":
      return <StepCoating />;
    case "decor":
      return <StepDecor />;
    case "inscription":
      return <StepInscription />;
    case "extras":
      return <StepExtras />;
    case "finish":
      return <StepFinish />;
  }
}

function ToolbarButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className="inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 text-[12.5px] font-semibold text-cocoa-soft transition-all duration-150 hover:bg-sand/80 hover:text-cocoa active:scale-95 disabled:pointer-events-none disabled:opacity-35 sm:px-3"
    >
      {children}
      <span className="hidden xl:inline">{label}</span>
    </button>
  );
}

export function ConstructorClient() {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const constructorHydrated = useConstructorStore((state) => state.hydrated);
  const ordersHydrated = useOrdersStore((state) => state.hydrated);
  const rawConfig = useConstructorStore((state) => state.config);
  const past = useConstructorStore((state) => state.past);
  const future = useConstructorStore((state) => state.future);
  const savedCount = useConstructorStore((state) => state.saved.length);
  const applyPreset = useConstructorStore((state) => state.applyPreset);
  const randomize = useConstructorStore((state) => state.randomize);
  const undo = useConstructorStore((state) => state.undo);
  const redo = useConstructorStore((state) => state.redo);
  const reset = useConstructorStore((state) => state.reset);
  const allOverrides = useOrdersStore((state) => state.overrides);

  const [stepIndex, setStepIndex] = useState(0);
  const [savedOpen, setSavedOpen] = useState(false);

  const hydrated = constructorHydrated && ordersHydrated;
  const overrides = ordersHydrated ? allOverrides : EMPTY;

  const safeConfig = useMemo(() => normalizeConfig(rawConfig, overrides), [rawConfig, overrides]);
  const breakdown = useMemo(() => calculatePrice(safeConfig, overrides), [safeConfig, overrides]);

  const currentStep = STEPS[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === STEPS.length - 1;
  const sizeObj = SIZE_BY_ID[safeConfig.size];

  if (!hydrated) {
    return <ConstructorSkeleton />;
  }

  const goNext = () => {
    if (isLast) {
      router.push("/checkout");
      return;
    }
    setStepIndex((index) => Math.min(STEPS.length - 1, index + 1));
  };

  const goPrev = () => setStepIndex((index) => Math.max(0, index - 1));

  const handlePreset = (presetId: string) => {
    const preset = PRESETS.find((item) => item.id === presetId);
    if (!preset) return;
    applyPreset(preset.id);
    toast.success(`Пресет «${preset.name}» применён`, {
      description: "Любой ингредиент можно поменять — кнопка «Отменить» вернёт прежний состав.",
    });
  };

  const handleRandom = () => {
    randomize(overrides);
    toast.success("Случайный торт собран", {
      description: "Не понравился? Нажмите ещё раз или вернитесь кнопкой «Отменить».",
    });
  };

  const handleReset = () => {
    reset();
    toast("Вернули базовую конфигурацию", {
      description: "Отменить действие можно кнопкой «Отменить».",
    });
  };

  return (
    <div className="relative pb-28 lg:pb-16">
      {/* фоновые пятна */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-40 top-24 size-[480px] rounded-full bg-[radial-gradient(circle,rgba(213,176,106,0.18),transparent_65%)]" />
        <div className="absolute -right-32 top-[55%] size-[440px] rounded-full bg-[radial-gradient(circle,rgba(163,44,78,0.08),transparent_65%)]" />
      </div>

      <div className="wrap pt-7 md:pt-10">
        {/* Заголовок */}
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Конструктор торта</p>
            <h1 className="mt-3 font-display text-[34px] leading-[1.04] tracking-[-0.02em] text-cocoa sm:text-[44px] lg:text-[50px]">
              Соберите торт по слоям
            </h1>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-cocoa-soft">
              Девять простых шагов, 3D-превью в реальном времени и честная цена без скрытых доплат.
              Всё, что вы выберете, сохраняется в этом браузере.
            </p>
          </div>
          <div className="hidden shrink-0 items-center gap-3 rounded-2xl border border-cocoa/10 bg-paper/70 px-4 py-3 lg:flex">
            <span className="grid size-9 place-items-center rounded-full bg-berry/10 text-berry">
              <Dices className="size-4" />
            </span>
            <p className="max-w-[190px] text-[12px] leading-snug text-cocoa-soft">
              Не хотите выбирать? Нажмите{" "}
              <button
                type="button"
                onClick={handleRandom}
                className="font-semibold text-berry underline decoration-berry/30 underline-offset-2 hover:decoration-berry"
              >
                «Случайный торт»
              </button>{" "}
              — кондитер соберёт вариант за вас.
            </p>
          </div>
        </div>

        {/* Шаги */}
        <nav aria-label="Шаги конструктора" className="no-scrollbar mt-7 overflow-x-auto pb-1">
          <ol className="flex w-max min-w-full items-center gap-1 rounded-[22px] border border-cocoa/10 bg-paper/70 p-1.5 backdrop-blur">
            {STEPS.map((step, index) => {
              const active = index === stepIndex;
              const done = index < stepIndex;
              return (
                <li key={step.id} className="flex-none">
                  <button
                    type="button"
                    onClick={() => setStepIndex(index)}
                    aria-current={active ? "step" : undefined}
                    className={cn(
                      "flex items-center gap-2 rounded-full px-3 py-2 text-[12.5px] font-semibold transition-all duration-200 sm:px-3.5",
                      active
                        ? "bg-cocoa text-paper shadow-[0_10px_22px_-14px_rgba(36,21,18,0.8)]"
                        : done
                          ? "text-cocoa hover:bg-sand/80"
                          : "text-cocoa-mute hover:bg-sand/60 hover:text-cocoa",
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-5 place-items-center rounded-full text-[10.5px] font-bold tabular-nums",
                        active
                          ? "bg-paper/15 text-gold"
                          : done
                            ? "bg-berry/12 text-berry"
                            : "bg-cocoa/[0.07] text-cocoa-mute",
                      )}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {step.short}
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
        <p className="sr-only" aria-live="polite">
          Шаг {stepIndex + 1} из {STEPS.length}: {currentStep.label}
        </p>

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_390px] xl:grid-cols-[minmax(0,1fr)_440px]">
          {/* 3D-превью и итог */}
          <aside className="order-1 min-w-0 space-y-4 lg:order-2 lg:sticky lg:top-24">
            <div className="relative h-[320px] overflow-hidden rounded-[30px] border border-cocoa/10 bg-sand shadow-card sm:h-[380px] xl:h-[390px]">
              <CakeViewer config={safeConfig} variant="panel" />
            </div>

            <div className="flex items-center justify-between gap-3 rounded-2xl border border-cocoa/10 bg-paper/80 px-4 py-3 text-[12.5px] lg:hidden">
              <span className="font-medium text-cocoa">
                {safeConfig.tiers} {pluralTiers(safeConfig.tiers)} · {sizeObj.diameter} см
              </span>
              <span className="text-cocoa-soft">
                ≈ {breakdown.weightKg.toFixed(1).replace(".", ",")} кг · ≈ {breakdown.portions} порций
              </span>
            </div>

            <div className="hidden lg:block">
              <SummaryPanel />
            </div>
          </aside>

          {/* Панель выбора */}
          <div className="order-2 min-w-0 lg:order-1">
            <div className="overflow-hidden rounded-[30px] border border-cocoa/10 bg-paper shadow-card">
              {/* Пресеты и инструменты */}
              <div className="flex flex-col gap-3 border-b border-cocoa/10 px-5 py-3.5 sm:px-7">
                <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
                  <span className="shrink-0 text-[11px] font-bold uppercase tracking-[0.12em] text-cocoa-mute">
                    Пресеты
                  </span>
                  {PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handlePreset(preset.id)}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-cocoa/15 bg-cream/70 px-3 py-1.5 text-[12.5px] font-semibold text-cocoa-soft transition-all duration-200 hover:border-cocoa/40 hover:bg-paper hover:text-cocoa active:scale-95"
                    >
                      <span
                        aria-hidden="true"
                        className="size-2 rounded-full"
                        style={{ backgroundColor: preset.accent }}
                      />
                      {preset.name}
                    </button>
                  ))}
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-0.5 self-start">
                  <ToolbarButton label="Отменить" onClick={undo} disabled={past.length === 0}>
                    <Undo2 className="size-4" />
                  </ToolbarButton>
                  <ToolbarButton label="Повторить" onClick={redo} disabled={future.length === 0}>
                    <Redo2 className="size-4" />
                  </ToolbarButton>
                  <ToolbarButton label="Случайный" onClick={handleRandom}>
                    <Dices className="size-4" />
                  </ToolbarButton>
                  <ToolbarButton label="Сбросить" onClick={handleReset}>
                    <RotateCcw className="size-4" />
                  </ToolbarButton>
                  <ToolbarButton label={savedCount ? `Проекты · ${savedCount}` : "Проекты"} onClick={() => setSavedOpen(true)}>
                    <span className="relative">
                      <Bookmark className="size-4" />
                      {savedCount > 0 && (
                        <span className="absolute -right-1.5 -top-1.5 grid min-w-3.5 place-items-center rounded-full bg-berry px-1 text-[9px] font-bold leading-[14px] text-paper">
                          {savedCount}
                        </span>
                      )}
                    </span>
                  </ToolbarButton>
                </div>
              </div>

              {/* Содержимое шага */}
              <div className="px-5 py-6 sm:px-7 sm:py-8">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={currentStep.id}
                    initial={reduceMotion ? false : { opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={reduceMotion ? undefined : { opacity: 0, x: -10 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {renderStep(currentStep.id)}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Навигация по шагам */}
              <div className="flex items-center justify-between gap-3 border-t border-cocoa/10 bg-cream/50 px-5 py-4 sm:px-7">
                <Button variant="ghost" size="md" onClick={goPrev} disabled={isFirst} aria-label="Предыдущий шаг">
                  <ArrowLeft className="size-4" />
                  Назад
                </Button>
                <div className="flex items-center gap-3">
                  <span className="hidden text-[12.5px] font-medium text-cocoa-mute sm:inline">
                    {stepIndex + 1} / {STEPS.length}
                  </span>
                  <Button size="md" onClick={goNext} className="px-5">
                    {isLast ? "К оформлению" : "Далее"}
                    <ArrowRight className="size-4" />
                  </Button>
                </div>
              </div>
            </div>

            <p className="mt-4 hidden text-center text-[12px] leading-relaxed text-cocoa-mute lg:block">
              Все изменения сохраняются автоматически. «Отменить» и «Повторить» работают для любого выбора.
            </p>
          </div>
        </div>
      </div>

      {/* Мобильная закреплённая панель заказа */}
      <div className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-cocoa/10 bg-paper/92 px-4 pt-3 backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-[11px] font-semibold uppercase tracking-[0.08em] text-cocoa-mute">
              Итого · {safeConfig.tiers} {pluralTiers(safeConfig.tiers)} · ≈ {breakdown.weightKg.toFixed(1).replace(".", ",")} кг
            </p>
            <p className="font-display text-[24px] leading-tight text-cocoa" aria-live="polite">
              {formatPrice(breakdown.subtotal)}
            </p>
          </div>
          <Button size="md" className="h-12 shrink-0 px-5 text-[14px]" onClick={() => router.push("/checkout")}>
            Заказать этот торт
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>

      <SavedProjectsDialog open={savedOpen} onOpenChange={setSavedOpen} />
    </div>
  );
}

function ConstructorSkeleton() {
  return (
    <div className="wrap pt-7 md:pt-10" aria-busy="true" aria-label="Загружаем конструктор">
      <div className="skeleton h-4 w-36 rounded-full" />
      <div className="skeleton mt-4 h-12 w-[70%] max-w-lg rounded-2xl" />
      <div className="skeleton mt-4 h-4 w-full max-w-xl rounded-full" />
      <div className="skeleton mt-4 h-4 w-2/3 max-w-md rounded-full" />
      <div className="skeleton mt-7 h-[58px] w-full rounded-[22px]" />
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_390px] xl:grid-cols-[minmax(0,1fr)_440px]">
        <div className="order-2 lg:order-1">
          <div className="skeleton h-[560px] w-full rounded-[30px]" />
        </div>
        <div className="order-1 space-y-4 lg:order-2">
          <div className="skeleton h-[320px] w-full rounded-[30px] sm:h-[380px]" />
          <div className="skeleton hidden h-[300px] w-full rounded-[26px] lg:block" />
        </div>
      </div>
    </div>
  );
}
