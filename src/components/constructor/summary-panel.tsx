"use client";

import { useRouter } from "next/navigation";
import { ArrowRight, ChevronDown, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getConfigSummaryEntries, formatPrice } from "@/lib/pricing";
import { SIZE_BY_ID } from "@/lib/menu";
import { useSafeConstructor } from "@/store/use-safe-constructor";

export function SummaryPanel() {
  const router = useRouter();
  const { config, overrides, breakdown } = useSafeConstructor();
  const entries = getConfigSummaryEntries(config, overrides);
  const byLabel = (label: string) => entries.find((entry) => entry.label === label)?.value ?? "—";
  const sizeObj = SIZE_BY_ID[config.size];

  const quickRows = [
    { label: "Бисквит", value: byLabel("Бисквит") },
    { label: "Начинка", value: byLabel("Начинка") },
    { label: "Крем", value: byLabel("Крем") },
    { label: "Покрытие", value: byLabel("Покрытие") },
    { label: "Декор", value: byLabel("Декор") },
  ];

  return (
    <div className="rounded-[26px] border border-cocoa/10 bg-paper p-5 shadow-card sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-berry">Ваш торт</p>
          <h2 className="mt-1.5 font-display text-[24px] leading-none text-cocoa">
            {config.tiers} {config.tiers === 1 ? "ярус" : "яруса"} · {sizeObj?.diameter} см
          </h2>
        </div>
        <span className="shrink-0 rounded-full border border-cocoa/12 bg-cream/80 px-3 py-1.5 text-[11.5px] font-medium text-cocoa-soft">
          ≈ {breakdown.weightKg.toFixed(1).replace(".", ",")} кг
        </span>
      </div>

      <dl className="mt-4 space-y-2">
        {quickRows.map((row) => (
          <div key={row.label} className="flex items-baseline justify-between gap-4 text-[13px]">
            <dt className="shrink-0 text-cocoa-mute">{row.label}</dt>
            <dd className="truncate text-right font-medium text-cocoa" title={row.value}>
              {row.value}
            </dd>
          </div>
        ))}
      </dl>

      <details className="group mt-4 rounded-2xl border border-cocoa/10 bg-cream/60">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-[12.5px] font-semibold text-cocoa-soft transition-colors hover:text-cocoa [&::-webkit-details-marker]:hidden">
          Состав и расчёт
          <ChevronDown className="size-4 transition-transform duration-300 group-open:rotate-180" />
        </summary>
        <div className="border-t border-cocoa/10 px-4 py-3">
          <ul className="space-y-1.5">
            {breakdown.lines.map((line) => (
              <li key={line.label} className="flex items-baseline justify-between gap-3 text-[12.5px]">
                <span className="text-cocoa-soft">{line.label}</span>
                <span className="shrink-0 font-medium tabular-nums text-cocoa">{formatPrice(line.amount)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[11.5px] leading-relaxed text-cocoa-mute">
            Вес ≈ {breakdown.weightKg.toFixed(1).replace(".", ",")} кг · примерно {breakdown.portions} порций.
          </p>
        </div>
      </details>

      <div className="mt-5 flex items-end justify-between gap-3 border-t border-cocoa/10 pt-4">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-cocoa-mute">Итого</p>
          <p className="mt-1 font-display text-[32px] leading-none text-cocoa" aria-live="polite">
            {formatPrice(breakdown.subtotal)}
          </p>
        </div>
        <p className="pb-1 text-right text-[11.5px] leading-snug text-cocoa-mute">
          ≈ {breakdown.portions} порций
          <br />
          {config.urgency === "express" ? "срочно, за 24 часа" : "за 48 часов"}
        </p>
      </div>

      <Button size="lg" className="mt-4 h-13 w-full text-[15px]" onClick={() => router.push("/checkout")}>
        Заказать этот торт
        <ArrowRight className="size-[18px]" />
      </Button>
      <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11.5px] leading-snug text-cocoa-mute">
        <Lock className="size-3.5 shrink-0" />
        Оплата и доставка — на следующем шаге. Без предоплаты.
      </p>
    </div>
  );
}
