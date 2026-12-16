import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { BRAND } from "@/lib/content";

export function CtaBand() {
  return (
    <section className="pb-20 pt-4 md:pb-28">
      <div className="wrap">
        <Reveal>
          <div className="grain relative overflow-hidden rounded-[36px] bg-[linear-gradient(125deg,#2b1814_0%,#3d201b_48%,#6d1f36_100%)] px-7 py-12 text-paper shadow-lift sm:px-12 md:py-16 lg:px-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-24 size-[380px] rounded-full bg-[radial-gradient(circle,rgba(213,176,106,0.32),transparent_65%)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 left-1/3 size-[320px] rounded-full bg-[radial-gradient(circle,rgba(163,44,78,0.5),transparent_65%)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-10 right-6 hidden font-display text-[220px] leading-none text-paper/[0.05] lg:block"
            >
              слой
            </div>

            <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-gold">
                  Есть повод?
                </p>
                <h2 className="mt-4 font-display text-[36px] leading-[1.06] tracking-[-0.015em] sm:text-[48px]">
                  Соберём торт, который
                  <br />
                  <span className="text-gold">станет центром стола</span>
                </h2>
                <p className="mt-5 max-w-lg text-[15.5px] leading-relaxed text-paper/70">
                  Пять минут в конструкторе — и мы знаем, какой торт испечь.
                  Ближайшие свободные слоты обычно есть через 2–3 дня, срочные — через 24 часа.
                </p>
              </div>

              <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row lg:flex-col xl:flex-row">
                <Button asChild size="lg" className="h-14 bg-gold px-8 text-cocoa shadow-none hover:bg-[#e2c07f]">
                  <Link href="/constructor">
                    Собрать торт
                    <ArrowRight className="size-[18px]" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="ghostLight"
                  size="lg"
                  className="h-14 border border-paper/25 px-7"
                >
                  <a href={`tel:${BRAND.phoneHref}`}>
                    <Phone className="size-4" />
                    {BRAND.phoneDisplay}
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
