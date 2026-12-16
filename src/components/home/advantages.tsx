import { Palette, Truck, Wheat } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { ADVANTAGES } from "@/lib/content";
import { cn } from "@/lib/utils";

const ICONS = {
  wheat: Wheat,
  truck: Truck,
  palette: Palette,
} as const;

export function Advantages() {
  return (
    <section className="py-16 md:py-24" aria-labelledby="advantages-title">
      <div className="wrap">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <Reveal className="max-w-2xl">
            <p className="eyebrow">Почему СЛОЙ</p>
            <h2
              id="advantages-title"
              className="mt-4 font-display text-[34px] leading-[1.08] tracking-[-0.015em] text-cocoa sm:text-[44px]"
            >
              Красивый торт — это следствие.
              <br />
              <span className="text-cocoa-mute">Главное — вкус и спокойствие.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="max-w-sm text-[15px] leading-relaxed text-cocoa-soft md:pb-1.5">
            Мы убрали из заказа торта всё, что обычно его усложняет: долгие согласования,
            непонятные доплаты и риск, что торт приедет не таким, как на фото.
          </Reveal>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {ADVANTAGES.map((item, index) => {
            const Icon = ICONS[item.icon];
            const dark = index === 0;
            return (
              <Reveal key={item.title} delay={index * 0.08}>
                <article
                  className={cn(
                    "group relative flex h-full flex-col overflow-hidden rounded-[28px] border p-7 transition-all duration-500 hover:-translate-y-1.5 md:p-8",
                    dark
                      ? "grain border-cocoa bg-cocoa text-paper shadow-lift"
                      : "border-cocoa/10 bg-paper text-cocoa shadow-soft hover:shadow-card",
                  )}
                >
                  <div className="flex items-start justify-between">
                    <span
                      className={cn(
                        "grid size-12 place-items-center rounded-2xl",
                        dark ? "bg-paper/10 text-gold" : "bg-sand text-berry",
                      )}
                    >
                      <Icon className="size-[22px]" strokeWidth={1.6} />
                    </span>
                    <span
                      className={cn(
                        "font-display text-sm",
                        dark ? "text-paper/35" : "text-cocoa/30",
                      )}
                    >
                      0{index + 1}
                    </span>
                  </div>

                  <div className="mt-8 flex items-baseline gap-2">
                    <span
                      className={cn(
                        "font-display text-[54px] leading-none tracking-[-0.02em]",
                        dark ? "text-gold" : "text-berry",
                      )}
                    >
                      {item.stat}
                    </span>
                    <span
                      className={cn(
                        "text-[13px] font-semibold uppercase tracking-[0.06em]",
                        dark ? "text-paper/60" : "text-cocoa-mute",
                      )}
                    >
                      {item.statLabel}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-[23px] leading-tight">{item.title}</h3>
                  <p
                    className={cn(
                      "mt-3 text-[14.5px] leading-relaxed",
                      dark ? "text-paper/70" : "text-cocoa-soft",
                    )}
                  >
                    {item.text}
                  </p>

                  {dark && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-16 -right-14 size-52 rounded-full border border-paper/10"
                    />
                  )}
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
