import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Hero } from "@/components/home/hero";
import { Advantages } from "@/components/home/advantages";
import { PresetShowcase } from "@/components/home/preset-showcase";
import { CakeCard } from "@/components/catalog/cake-card";
import { Process } from "@/components/home/process";
import { Reviews } from "@/components/home/reviews";
import { CtaBand } from "@/components/home/cta-band";
import { FaqAccordion } from "@/components/faq/faq-accordion";
import { Reveal } from "@/components/motion/reveal";
import { CATALOG_CAKES } from "@/lib/catalog";
import { FAQ_ITEMS } from "@/lib/content";

export default function HomePage() {
  const popular = CATALOG_CAKES.slice(0, 4);
  const homeFaq = FAQ_ITEMS.slice(0, 5);

  return (
    <>
      <Hero />
      <Advantages />
      <PresetShowcase />

      {/* Популярные торты */}
      <section className="pb-16 pt-4 md:pb-24" aria-labelledby="popular-title">
        <div className="wrap">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <Reveal className="max-w-2xl">
              <p className="eyebrow">Выбор гостей</p>
              <h2
                id="popular-title"
                className="mt-4 font-display text-[34px] leading-[1.08] tracking-[-0.015em] text-cocoa sm:text-[44px]"
              >
                Торты, которые заказывают
                <br />
                <span className="text-cocoa-mute">чаще всего</span>
              </h2>
            </Reveal>
            <Reveal delay={0.08}>
              <Link
                href="/catalog"
                className="group inline-flex items-center gap-2 rounded-full border border-cocoa/20 px-5 py-3 text-sm font-semibold text-cocoa transition-colors hover:border-cocoa/45 hover:bg-paper"
              >
                Весь каталог
                <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </Reveal>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {popular.map((cake, index) => (
              <Reveal key={cake.id} delay={index * 0.06} className="h-full">
                <CakeCard cake={cake} className="h-full" />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <Process />
      <Reviews />

      {/* FAQ */}
      <section className="pb-8 pt-16 md:pb-12 md:pt-24" aria-labelledby="home-faq-title">
        <div className="wrap grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <Reveal>
            <p className="eyebrow">Вопросы и ответы</p>
            <h2
              id="home-faq-title"
              className="mt-4 font-display text-[34px] leading-[1.08] tracking-[-0.015em] text-cocoa sm:text-[42px]"
            >
              Коротко о важном
            </h2>
            <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-cocoa-soft">
              Собрали ответы на вопросы, которые чаще всего задают перед первым заказом.
              Не нашли свой — напишите или позвоните, ответит живой кондитер.
            </p>
            <div className="mt-7">
              <Link
                href="/faq"
                className="group inline-flex items-center gap-2 rounded-full bg-cocoa px-5 py-3 text-sm font-semibold text-paper transition-colors hover:bg-[#3a2520]"
              >
                Все 10 вопросов
                <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="rounded-[28px] border border-cocoa/10 bg-paper px-6 py-2 shadow-soft sm:px-8">
              <FaqAccordion items={homeFaq} defaultOpen={homeFaq[0]?.id} />
            </div>
          </Reveal>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
