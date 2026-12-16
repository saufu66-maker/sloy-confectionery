"use client";

import { useRouter } from "next/navigation";
import { ArrowUpRight, SlidersHorizontal, Star } from "lucide-react";
import { toast } from "sonner";
import { CakeArt } from "@/components/cake/CakeArt";
import { Button } from "@/components/ui/button";
import { OCCASION_LABELS } from "@/lib/catalog";
import { calculatePrice, formatPrice } from "@/lib/pricing";
import { normalizeConfig, useConstructorStore } from "@/store/constructor-store";
import { useOrdersStore } from "@/store/orders-store";
import type { CatalogCake } from "@/lib/types";
import { cn } from "@/lib/utils";

export function CakeCard({ cake, className }: { cake: CatalogCake; className?: string }) {
  const router = useRouter();
  const applyConfig = useConstructorStore((state) => state.applyConfig);
  const overrides = useOrdersStore((state) => state.overrides);
  const hydrated = useOrdersStore((state) => state.hydrated);

  const effectiveOverrides = hydrated ? overrides : {};
  const effectiveConfig = normalizeConfig(cake.config, effectiveOverrides);
  const price = calculatePrice(effectiveConfig, effectiveOverrides).subtotal;

  const sendToConstructor = () => {
    applyConfig(effectiveConfig);
    toast.success(`«${cake.name}» открыт в конструкторе`, {
      description: "Меняйте ярусы, вкусы и декор — всё пересчитается автоматически.",
    });
    router.push("/constructor");
  };

  const orderNow = () => {
    applyConfig(effectiveConfig);
    router.push("/checkout");
  };

  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-[28px] border border-cocoa/10 bg-paper shadow-soft transition-all duration-500 hover:-translate-y-1.5 hover:shadow-card",
        className,
      )}
    >
      <div
        className="relative aspect-[5/5.1] overflow-hidden"
        style={{
          background: `radial-gradient(120% 95% at 50% 12%, ${cake.artGlow}66 0%, ${cake.artBg} 52%, #f8f1e7 100%)`,
        }}
      >
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 aspect-square w-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/50"
        />
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 aspect-square w-[92%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.55),transparent_68%)]"
        />

        {cake.badge && (
          <span className="absolute left-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full bg-cocoa px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-paper shadow-sm">
            <span className="size-1.5 rounded-full bg-gold" />
            {cake.badge}
          </span>
        )}
        <span className="absolute right-4 top-4 z-10 inline-flex items-center gap-1 rounded-full border border-white/70 bg-white/70 px-2.5 py-1.5 text-[12px] font-semibold text-cocoa backdrop-blur-md">
          <Star className="size-3.5 fill-gold text-gold" />
          {cake.rating.toFixed(1).replace(".", ",")}
          <span className="font-normal text-cocoa-mute">· {cake.reviews}</span>
        </span>

        <div className="absolute inset-x-0 bottom-0 top-6 flex items-end justify-center px-6 pb-1 transition-transform duration-700 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.035]">
          <CakeArt
            config={effectiveConfig}
            title={`${cake.name} — ${cake.tagline}`}
            className="h-full w-auto max-w-full drop-shadow-[0_22px_26px_rgba(36,21,18,0.14)]"
          />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-berry">
            {OCCASION_LABELS[cake.occasion]}
          </span>
          <span className="text-[11.5px] font-medium text-cocoa-mute">{cake.flavorLabel}</span>
        </div>

        <h3 className="mt-2.5 font-display text-[24px] leading-[1.12] text-cocoa">{cake.name}</h3>
        <p className="mt-2 line-clamp-2 min-h-[42px] text-[13.5px] leading-relaxed text-cocoa-soft">
          {cake.tagline}
        </p>

        <div className="mt-5 flex items-end justify-between gap-3 border-t border-cocoa/10 pt-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-cocoa-mute">
              Стоимость
            </p>
            <p className="mt-0.5 font-display text-[24px] leading-none text-cocoa">{formatPrice(price)}</p>
          </div>
          <p className="pb-0.5 text-right text-[12px] leading-snug text-cocoa-mute">
            {cake.config.tiers} {cake.config.tiers === 1 ? "ярус" : "яруса"} ·{" "}
            {cake.config.size === "s" ? "16" : cake.config.size === "m" ? "20" : "24"} см
          </p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button variant="outline" size="sm" className="h-10 px-3" onClick={sendToConstructor}>
            <SlidersHorizontal className="size-3.5" />
            В конструктор
          </Button>
          <Button size="sm" className="h-10 px-3" onClick={orderNow}>
            Заказать
            <ArrowUpRight className="size-4" />
          </Button>
        </div>
      </div>
    </article>
  );
}
