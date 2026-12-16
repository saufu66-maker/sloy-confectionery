import Link from "next/link";
import { ArrowRight, Sparkles, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CakeViewer } from "@/components/cake/CakeViewer";
import { Reveal } from "@/components/motion/reveal";
import { HERO_CONFIG, SIZE_BY_ID } from "@/lib/menu";
import { calculatePrice, formatPrice } from "@/lib/pricing";

const MARQUEE_ITEMS = [
  "Свежие ягоды каждое утро",
  "Печём в день доставки",
  "3D-конструктор торта",
  "Доставка в термобоксах",
  "Срочный заказ за 24 часа",
  "Натуральные красители",
  "Ручная сборка",
];

export function Hero() {
  const heroPrice = calculatePrice(HERO_CONFIG).subtotal;
  const heroSize = SIZE_BY_ID[HERO_CONFIG.size];

  return (
    <section className="relative overflow-hidden">
      {/* фон */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-40 top-10 size-[520px] rounded-full bg-[radial-gradient(circle,rgba(213,176,106,0.22),transparent_65%)]" />
        <div className="absolute -right-32 top-1/3 size-[600px] rounded-full bg-[radial-gradient(circle,rgba(163,44,78,0.10),transparent_65%)]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-sand/40" />
      </div>

      <div className="wrap grid items-center gap-12 pb-14 pt-10 md:pb-20 md:pt-14 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10 lg:pb-24 lg:pt-16">
        {/* Текст */}
        <div className="relative z-10 max-w-xl">
          <Reveal>
            <p className="inline-flex items-center gap-2.5 rounded-full border border-cocoa/12 bg-paper/70 py-1.5 pl-2 pr-4 text-[12px] font-semibold tracking-[0.02em] text-cocoa-soft backdrop-blur">
              <span className="grid size-6 place-items-center rounded-full bg-berry text-paper">
                <Sparkles className="size-3.5" />
              </span>
              Кондитерская полного цикла · Москва
            </p>
          </Reveal>

          <Reveal delay={0.06}>
            <h1 className="mt-6 font-display text-[42px] leading-[1.04] tracking-[-0.02em] text-cocoa sm:text-[56px] lg:text-[64px] xl:text-[70px]">
              Торт, собранный{" "}
              <span className="relative inline-block text-berry">
                по вашему
                <svg
                  aria-hidden="true"
                  viewBox="0 0 240 14"
                  className="absolute -bottom-1 left-0 h-3 w-full text-berry/45"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M3 9 C 50 2, 120 3, 237 7"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>{" "}
              вкусу
            </h1>
          </Reveal>

          <Reveal delay={0.12}>
            <p className="mt-6 max-w-[30rem] text-[16px] leading-relaxed text-cocoa-soft md:text-[17px]">
              Выбирайте ярусы, начинку и декор в конструкторе, смотрите результат в 3D
              и получайте свежий торт к нужному часу. Без звонков, переписок и сюрпризов в чеке.
            </p>
          </Reveal>

          <Reveal delay={0.18}>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button asChild size="lg" className="h-14 px-8 text-[15px]">
                <Link href="/constructor">
                  Собрать торт
                  <ArrowRight className="size-[18px]" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-14 px-7">
                <Link href="/catalog">Смотреть коллекции</Link>
              </Button>
            </div>
          </Reveal>

          <Reveal delay={0.24}>
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-5 border-t border-cocoa/12 pt-6">
              <div>
                <dt className="flex items-center gap-1 text-[12px] font-semibold uppercase tracking-[0.08em] text-cocoa-mute">
                  4,9
                  <Star className="size-3.5 fill-gold text-gold" />
                </dt>
                <dd className="mt-1 text-[13px] leading-snug text-cocoa-soft">128 отзывов гостей</dd>
              </div>
              <div>
                <dt className="text-[12px] font-semibold uppercase tracking-[0.08em] text-cocoa-mute">
                  4 800+
                </dt>
                <dd className="mt-1 text-[13px] leading-snug text-cocoa-soft">тортов с 2019 года</dd>
              </div>
              <div>
                <dt className="text-[12px] font-semibold uppercase tracking-[0.08em] text-cocoa-mute">
                  48 часов
                </dt>
                <dd className="mt-1 text-[13px] leading-snug text-cocoa-soft">
                  или 24 часа, если срочно
                </dd>
              </div>
            </dl>
          </Reveal>
        </div>

        {/* Визуал */}
        <Reveal delay={0.1} y={30} className="relative">
          <div className="relative mx-auto w-full max-w-[530px]">
            {/* арка */}
            <div className="relative aspect-[4/4.7] overflow-hidden rounded-t-[999px] rounded-b-[40px] border border-cocoa/12 bg-sand shadow-[0_50px_100px_-50px_rgba(36,21,18,0.55)]">
              <CakeViewer config={HERO_CONFIG} variant="hero" />
              <div className="pointer-events-none absolute inset-0 rounded-t-[999px] rounded-b-[40px] ring-1 ring-inset ring-white/30" />
            </div>

            {/* лёгкий декор */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-4 top-16 hidden size-24 animate-[spin_26s_linear_infinite] rounded-full border border-dashed border-cocoa/25 lg:block"
            >
              <span className="absolute left-1/2 top-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-cream font-display text-sm text-cocoa shadow-soft">
                слой
              </span>
            </div>

            {/* карточка с параметрами */}
            <div className="absolute -left-2 bottom-16 z-20 hidden w-[210px] animate-[float_7s_ease-in-out_infinite] rounded-2xl border border-white/70 bg-paper/90 p-4 shadow-lift backdrop-blur-md sm:block lg:-left-10">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-berry">
                <span className="size-1.5 rounded-full bg-berry" />
                Собрано в конструкторе
              </div>
              <p className="mt-2 font-display text-[19px] leading-tight text-cocoa">
                {HERO_CONFIG.tiers} яруса · {heroSize.diameter} см
              </p>
              <p className="mt-1 text-[12.5px] text-cocoa-mute">
                Ягодный каскад, живые цветы, золото
              </p>
              <div className="mt-3 flex items-center justify-between border-t border-cocoa/10 pt-3">
                <span className="text-[11.5px] text-cocoa-mute">≈ {heroSize.portions}</span>
                <span className="font-display text-[18px] text-cocoa">{formatPrice(heroPrice)}</span>
              </div>
            </div>

            {/* круглая печать */}
            <div className="absolute -right-1 bottom-8 z-20 hidden size-[104px] rotate-6 flex-col items-center justify-center rounded-full border border-gold/60 bg-cocoa text-center text-paper shadow-lift sm:flex lg:-right-6">
              <span className="font-display text-[26px] leading-none text-gold">48</span>
              <span className="mt-1 text-[9.5px] font-semibold uppercase leading-tight tracking-[0.14em] text-paper/80">
                часов
                <br />
                от идеи
                <br />
                до стола
              </span>
            </div>
          </div>
        </Reveal>
      </div>

      {/* бегущая строка */}
      <div className="relative border-y border-cocoa/10 bg-paper/55 py-3.5">
        <div className="flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]">
          <div className="flex w-max animate-[marquee_32s_linear_infinite] items-center gap-8 pr-8">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, index) => (
              <span
                key={index}
                className="flex items-center gap-8 whitespace-nowrap text-[12px] font-semibold uppercase tracking-[0.16em] text-cocoa-soft"
              >
                {item}
                <span className="text-berry" aria-hidden="true">
                  ✦
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
