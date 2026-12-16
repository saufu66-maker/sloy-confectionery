"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Dices, Layers, Save, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { CakeArt } from "@/components/cake/CakeArt";
import { Button } from "@/components/ui/button";
import { PRESETS } from "@/lib/menu";
import { calculatePrice, formatPrice, pluralTiers } from "@/lib/pricing";
import { formatWeight } from "@/lib/utils";
import { normalizeConfig, useConstructorStore } from "@/store/constructor-store";
import { useOrdersStore } from "@/store/orders-store";
import { cn } from "@/lib/utils";

const FEATURES = [
  { icon: Layers, text: "3D-превью в реальном времени" },
  { icon: Sparkles, text: "Цена пересчитывается на каждом шаге" },
  { icon: Save, text: "Проект можно сохранить и вернуться позже" },
];

export function PresetShowcase() {
  const router = useRouter();
  const [activeId, setActiveId] = useState(PRESETS[0].id);
  const active = PRESETS.find((preset) => preset.id === activeId) ?? PRESETS[0];
  const applyPreset = useConstructorStore((state) => state.applyPreset);
  const overrides = useOrdersStore((state) => state.overrides);
  const ordersHydrated = useOrdersStore((state) => state.hydrated);
  const constructorHydrated = useConstructorStore((state) => state.hydrated);

  const breakdown = useMemo(
    () => calculatePrice(normalizeConfig(active.config, ordersHydrated ? overrides : {}), ordersHydrated ? overrides : {}),
    [active.config, overrides, ordersHydrated],
  );

  const openInConstructor = () => {
    applyPreset(active.id);
    toast.success(`Пресет «${active.name}» открыт в конструкторе`);
    router.push("/constructor");
  };

  return (
    <section className="py-14 md:py-20" aria-labelledby="showcase-title">
      <div className="wrap">
        <div className="grain relative overflow-hidden rounded-[36px] border border-cocoa/10 bg-paper shadow-card">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 -top-24 size-[420px] rounded-full bg-[radial-gradient(circle,rgba(163,44,78,0.10),transparent_65%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 right-0 size-[460px] rounded-full bg-[radial-gradient(circle,rgba(213,176,106,0.22),transparent_65%)]"
          />

          <div className="relative grid gap-0 lg:grid-cols-[0.92fr_1.08fr]">
            {/* Левая колонка */}
            <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12 xl:p-14">
              <p className="eyebrow">Конструктор тортов</p>
              <h2
                id="showcase-title"
                className="mt-4 font-display text-[32px] leading-[1.08] tracking-[-0.015em] text-cocoa sm:text-[40px]"
              >
                Начните с готовой идеи —{" "}
                <span className="text-berry">и меняйте всё, что хочется</span>
              </h2>
              <p className="mt-4 max-w-md text-[15px] leading-relaxed text-cocoa-soft">
                Четыре пресета, с которых легко стартовать. Выберите настроение праздника,
                а ярусы, вкусы и декор можно будет поменять в один клик.
              </p>

              {/* Пресеты */}
              <div className="mt-7 flex flex-wrap gap-2" role="tablist" aria-label="Пресеты тортов">
                {PRESETS.map((preset) => {
                  const selected = preset.id === activeId;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveId(preset.id)}
                      className={cn(
                        "inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-[13.5px] font-semibold transition-all duration-200 active:scale-95",
                        selected
                          ? "border-cocoa bg-cocoa text-paper shadow-[0_12px_24px_-14px_rgba(36,21,18,0.8)]"
                          : "border-cocoa/15 bg-cream/70 text-cocoa-soft hover:border-cocoa/35 hover:text-cocoa",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className="size-2.5 rounded-full ring-2 ring-white/40"
                        style={{ backgroundColor: preset.accent }}
                      />
                      {preset.name}
                    </button>
                  );
                })}
              </div>

              <p className="mt-5 min-h-[24px] text-[14.5px] leading-relaxed text-cocoa-soft">
                <span className="font-semibold text-cocoa">{active.name}:</span> {active.description.toLowerCase()}.
              </p>

              {/* Параметры */}
              <dl className="mt-6 grid grid-cols-3 gap-3">
                <div className="rounded-2xl border border-cocoa/10 bg-cream/70 px-4 py-3">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-cocoa-mute">
                    Ярусы
                  </dt>
                  <dd className="mt-1 font-display text-[20px] text-cocoa">
                    {active.config.tiers} {pluralTiers(active.config.tiers)}
                  </dd>
                </div>
                <div className="rounded-2xl border border-cocoa/10 bg-cream/70 px-4 py-3">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-cocoa-mute">
                    Вес
                  </dt>
                  <dd className="mt-1 font-display text-[20px] text-cocoa">
                    {formatWeight(breakdown.weightKg)}
                  </dd>
                </div>
                <div className="rounded-2xl border border-cocoa/10 bg-cream/70 px-4 py-3">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-cocoa-mute">
                    Цена
                  </dt>
                  <dd className="mt-1 font-display text-[20px] text-berry">
                    {formatPrice(breakdown.subtotal)}
                  </dd>
                </div>
              </dl>

              <ul className="mt-7 space-y-2.5">
                {FEATURES.map((feature) => (
                  <li key={feature.text} className="flex items-center gap-3 text-[14px] text-cocoa-soft">
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-berry/10 text-berry">
                      <Check className="size-3.5" strokeWidth={2.4} />
                    </span>
                    {feature.text}
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button size="lg" onClick={openInConstructor} className="h-13 px-7">
                  Открыть в конструкторе
                  <ArrowRight className="size-4" />
                </Button>
                <Button asChild variant="outline" size="lg" className="h-13 px-6">
                  <Link href="/catalog">Готовые торты</Link>
                </Button>
              </div>
              {!constructorHydrated && (
                <p className="mt-3 text-xs text-cocoa-mute">Загружаем ваш сохранённый проект…</p>
              )}
            </div>

            {/* Правая колонка с иллюстрацией */}
            <div className="relative flex min-h-[420px] items-center justify-center overflow-hidden p-6 sm:min-h-[520px] sm:p-10">
              <div
                className="absolute inset-0 transition-colors duration-700"
                style={{
                  background: `linear-gradient(150deg, ${active.config.tiers === 3 ? "#efe4d4" : "#f4ebe0"} 0%, #fbf6ef 45%, #f1e0d2 100%)`,
                }}
              />
              <div
                aria-hidden="true"
                className="absolute left-1/2 top-1/2 aspect-square w-[86%] max-w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_50%_45%,rgba(255,255,255,0.9),rgba(255,255,255,0)_66%)]"
              />
              <div
                aria-hidden="true"
                className="absolute left-1/2 top-1/2 aspect-square w-[70%] max-w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-cocoa/[0.07]"
              />
              <div
                key={active.id}
                className="relative z-10 w-full max-w-[360px] animate-[pop_500ms_cubic-bezier(0.22,1,0.36,1)] sm:max-w-[400px]"
              >
                <CakeArt
                  config={active.config}
                  title={`Пресет «${active.name}»: ${active.description}`}
                  className="drop-shadow-[0_30px_40px_rgba(36,21,18,0.12)]"
                />
              </div>

              {/* чип с названием */}
              <div className="absolute left-6 top-6 z-20 rounded-full border border-white/70 bg-white/70 px-4 py-2 text-[12px] font-semibold text-cocoa shadow-sm backdrop-blur-md sm:left-8 sm:top-8">
                Пресет · {active.name}
              </div>
              <div className="absolute bottom-6 right-6 z-20 flex items-center gap-2 rounded-full border border-white/70 bg-white/70 px-4 py-2 text-[12px] font-medium text-cocoa-soft shadow-sm backdrop-blur-md sm:bottom-8 sm:right-8">
                <Dices className="size-3.5 text-berry" />
                В конструкторе есть «Случайный торт»
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
