import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { PROCESS_STEPS } from "@/lib/content";

export function Process() {
  return (
    <section className="grain relative overflow-hidden bg-cocoa py-16 text-paper md:py-24" aria-labelledby="process-title">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 top-1/2 -translate-y-1/2 select-none font-display text-[28vw] leading-none text-paper/[0.035]"
      >
        слой
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 size-[420px] rounded-full bg-[radial-gradient(circle,rgba(213,176,106,0.16),transparent_65%)]"
      />

      <div className="wrap relative z-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <Reveal className="max-w-2xl">
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-gold">Как это работает</p>
            <h2
              id="process-title"
              className="mt-4 font-display text-[34px] leading-[1.08] tracking-[-0.015em] sm:text-[44px]"
            >
              От идеи до праздника —{" "}
              <span className="text-paper/45">три спокойных шага</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <Link
              href="/constructor"
              className="group inline-flex items-center gap-2 rounded-full border border-paper/20 px-5 py-3 text-sm font-semibold text-paper transition-colors hover:border-gold/60 hover:text-gold"
            >
              Начать с первого шага
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </Reveal>
        </div>

        <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
          {PROCESS_STEPS.map((step, index) => (
            <Reveal key={step.number} delay={index * 0.1}>
              <li className="relative flex h-full flex-col border-t border-paper/15 pt-7">
                <span className="absolute -top-[13px] left-0 rounded-full border border-paper/15 bg-cocoa px-2.5 py-1 text-[11px] font-bold tracking-[0.12em] text-gold">
                  {step.number}
                </span>
                <div className="flex items-center justify-between gap-4">
                  <h3 className="font-display text-[28px] leading-none">{step.title}</h3>
                  <span className="rounded-full bg-paper/[0.07] px-3 py-1 text-[11.5px] font-medium text-paper/60">
                    {step.time}
                  </span>
                </div>
                <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-paper/65">{step.text}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
