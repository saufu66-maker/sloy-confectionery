import type { Metadata } from "next";
import { absoluteUrl } from "@/lib/site";
import Link from "next/link";
import { ArrowRight, Heart, Leaf, Quote, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { CakeArt } from "@/components/cake/CakeArt";
import {
  ABOUT_STATS,
  ABOUT_VALUES,
  BRAND,
  TEAM,
} from "@/lib/content";
import { HERO_CONFIG } from "@/lib/menu";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "О кондитерской",
  description:
    "СЛОЙ — небольшая кондитерская в Москве. С 2019 года печём торты на заказ из свежих продуктов, собираем вручную и доставляем в термобоксах. Познакомьтесь с командой и принципами.",
  alternates: { canonical: absoluteUrl("/about") },
};

const VALUE_ICONS = [Heart, Leaf, ShieldCheck, Sparkles];

export default function AboutPage() {
  return (
    <div className="relative overflow-hidden pb-10">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-36 top-0 size-[460px] rounded-full bg-[radial-gradient(circle,rgba(213,176,106,0.22),transparent_65%)]" />
        <div className="absolute -right-32 top-[30%] size-[500px] rounded-full bg-[radial-gradient(circle,rgba(163,44,78,0.09),transparent_65%)]" />
      </div>

      {/* Hero */}
      <section className="wrap pt-10 md:pt-14">
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <Reveal>
            <p className="eyebrow">О кондитерской «Слой»</p>
            <h1 className="mt-4 font-display text-[40px] leading-[1.04] tracking-[-0.02em] text-cocoa sm:text-[52px] lg:text-[60px]">
              Мы печём торты так,
              <br />
              <span className="text-berry">как пекли бы для себя</span>
            </h1>
            <p className="mt-6 max-w-xl text-[16px] leading-relaxed text-cocoa-soft md:text-[17px]">
              СЛОЙ начался в 2019 году с домашней кухни, одного духового шкафа и убеждения,
              что торт на заказ может быть честным: понятный состав, прозрачная цена
              и вкус, ради которого хочется попросить добавку.
            </p>
            <p className="mt-4 max-w-xl text-[15.5px] leading-relaxed text-cocoa-soft">
              Сегодня у нас собственный цех на Малой Бронной, команда из двенадцати человек
              и 3D-конструктор, который помогает собрать торт, не потратив ни одного звонка.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="h-13 px-7">
                <Link href="/constructor">
                  Собрать торт
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-13 px-6">
                <Link href="/contacts">Приехать в гости</Link>
              </Button>
            </div>
          </Reveal>

          <Reveal delay={0.1} y={28}>
            <div className="relative mx-auto w-full max-w-[440px]">
              <div className="relative aspect-[4/4.4] overflow-hidden rounded-t-[999px] rounded-b-[36px] border border-cocoa/10 bg-[radial-gradient(110%_90%_at_50%_12%,#fdf8f1_0%,#f1e2d1_55%,#e4ccb6_100%)] shadow-[0_44px_90px_-46px_rgba(36,21,18,0.5)]">
                <div aria-hidden="true" className="absolute left-1/2 top-1/2 aspect-square w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/60" />
                <div className="absolute inset-0 flex items-center justify-center px-10 pb-8 pt-16">
                  <CakeArt config={HERO_CONFIG} title="Фирменный торт кондитерской СЛОЙ" className="h-full w-auto max-w-full drop-shadow-[0_26px_30px_rgba(36,21,18,0.16)]" />
                </div>
              </div>
              <div className="absolute -bottom-5 -left-3 rounded-2xl border border-white/70 bg-paper/92 px-4 py-3 shadow-lift backdrop-blur sm:-left-8">
                <p className="font-display text-[26px] leading-none text-berry">с 2019</p>
                <p className="mt-1 text-[11.5px] text-cocoa-mute">года на Малой Бронной</p>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Цифры */}
        <Reveal delay={0.1}>
          <dl className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-[28px] border border-cocoa/10 bg-cocoa/10 md:grid-cols-4">
            {ABOUT_STATS.map((stat) => (
              <div key={stat.label} className="bg-paper px-5 py-6 text-center sm:px-6 sm:py-7">
                <dt className="sr-only">{stat.label}</dt>
                <dd className="font-display text-[34px] leading-none text-cocoa sm:text-[42px]">{stat.value}</dd>
                <p className="mt-2 text-[12.5px] font-medium text-cocoa-mute">{stat.label}</p>
              </div>
            ))}
          </dl>
        </Reveal>
      </section>

      {/* История */}
      <section className="wrap pt-20 md:pt-28">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <Reveal>
            <p className="eyebrow">Наша история</p>
            <h2 className="mt-4 font-display text-[34px] leading-[1.08] tracking-[-0.015em] text-cocoa sm:text-[42px]">
              Всё началось с одного
              <br />
              <span className="text-cocoa-mute">дня рождения</span>
            </h2>
            <div className="grain relative mt-8 overflow-hidden rounded-[28px] bg-cocoa p-7 text-paper shadow-lift">
              <Quote className="size-8 text-gold" strokeWidth={1.4} />
              <p className="mt-4 font-display text-[22px] leading-[1.35]">
                «Я испекла первый торт для мамы и поняла: людям важно не только
                «красиво», но и чтобы было по-настоящему вкусно. С этого всё и пошло».
              </p>
              <p className="mt-5 border-t border-paper/15 pt-4 text-[13px] text-paper/65">
                Анна Смирнова, основательница и шеф-кондитер
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="prose-copy max-w-2xl">
              <h2 className="hidden">Как всё устроено</h2>
              <p>
                Первые заказы мы принимали по знакомым: «Малиновый бархат» на свадьбу подруги,
                «Ванильное облако» на день рождения соседской дочки. Через год арендовали
                небольшой цех, а ещё через два — открыли кондитерскую на Малой Бронной,
                куда можно зайти за кофе и куском торта.
              </p>
              <p>
                Мы сознательно остаёмся небольшой кондитерской. Не берём больше двадцати
                заказов в день, чтобы каждый торт собирался руками, а не конвейером.
                Бисквиты печём утром в день сборки, ягоды привозят к открытию,
                кремы стабилизируем естественно — без ускорителей и заменителей.
              </p>
              <p>
                В 2025 году мы запустили конструктор с 3D-превью. Хотелось, чтобы выбор торта
                занимал несколько минут и приносил удовольствие: выбрал ярусы, начинку и декор —
                сразу видишь результат и точную цену. Без «от 3 000 ₽» и сюрпризов в чеке.
              </p>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-cocoa/10 bg-paper p-5">
                  <p className="font-display text-[20px] leading-tight text-cocoa">Своя кондитерская</p>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-cocoa-soft">
                    {BRAND.address}. Каждый день — свежая выпечка, кофе и кусочки фирменных тортов.
                  </p>
                </div>
                <div className="rounded-2xl border border-cocoa/10 bg-paper p-5">
                  <p className="font-display text-[20px] leading-tight text-cocoa">Свой цех</p>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-cocoa-soft">
                    Все торты на заказ готовятся на одной кухне под контролем технолога и шеф-кондитера.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Принципы */}
      <section className="wrap pt-20 md:pt-28">
        <Reveal className="max-w-2xl">
          <p className="eyebrow">Принципы</p>
          <h2 className="mt-4 font-display text-[34px] leading-[1.08] tracking-[-0.015em] text-cocoa sm:text-[42px]">
            Четыре правила, от которых
            <br />
            <span className="text-cocoa-mute">мы не отступаем</span>
          </h2>
        </Reveal>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {ABOUT_VALUES.map((value, index) => {
            const Icon = VALUE_ICONS[index % VALUE_ICONS.length];
            const dark = index === 0 || index === 3;
            return (
              <Reveal key={value.title} delay={index * 0.06}>
                <article
                  className={cn(
                    "group flex h-full gap-5 rounded-[28px] border p-6 transition-all duration-500 hover:-translate-y-1 sm:p-7",
                    dark
                      ? "grain border-berry/20 bg-gradient-to-br from-berry to-berry-dark text-paper shadow-lift"
                      : "border-cocoa/10 bg-paper text-cocoa shadow-soft hover:shadow-card",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-12 shrink-0 place-items-center rounded-2xl",
                      dark ? "bg-paper/12 text-gold" : "bg-sand text-berry",
                    )}
                  >
                    <Icon className="size-[22px]" strokeWidth={1.6} />
                  </span>
                  <div>
                    <div className="flex items-baseline gap-3">
                      <span className={cn("font-display text-[13px]", dark ? "text-gold" : "text-berry/60")}>
                        0{index + 1}
                      </span>
                      <h3 className="font-display text-[24px] leading-tight">{value.title}</h3>
                    </div>
                    <p className={cn("mt-2.5 text-[14.5px] leading-relaxed", dark ? "text-paper/75" : "text-cocoa-soft")}>
                      {value.text}
                    </p>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Команда */}
      <section className="wrap pt-20 md:pt-28">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <Reveal className="max-w-2xl">
            <p className="eyebrow">Команда</p>
            <h2 className="mt-4 font-display text-[34px] leading-[1.08] tracking-[-0.015em] text-cocoa sm:text-[42px]">
              Люди, которые собирают
              <br />
              <span className="text-cocoa-mute">ваши торты</span>
            </h2>
          </Reveal>
          <Reveal delay={0.08} className="max-w-sm text-[14.5px] leading-relaxed text-cocoa-soft">
            В цехе и кондитерской работают двенадцать человек. Вот те, с кем вы точно
            пересечётесь, если зайдёте к нам или позвоните.
          </Reveal>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {TEAM.map((person, index) => (
            <Reveal key={person.name} delay={index * 0.07}>
              <article className="flex h-full flex-col overflow-hidden rounded-[28px] border border-cocoa/10 bg-paper shadow-soft transition-all duration-500 hover:-translate-y-1 hover:shadow-card">
                <div className="relative h-44 overflow-hidden bg-sand/70">
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 opacity-90"
                    style={{
                      background: `radial-gradient(90% 110% at 20% 0%, ${person.color}33 0%, transparent 60%), linear-gradient(135deg, #f4ebdf 0%, #e9d9c6 100%)`,
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute -bottom-10 -right-6 font-display text-[170px] leading-none opacity-[0.08]"
                    style={{ color: person.color }}
                  >
                    {person.initials.slice(0, 1)}
                  </div>
                  <span
                    className="absolute bottom-5 left-6 grid size-20 place-items-center rounded-full border-4 border-paper font-display text-[26px] text-paper shadow-soft"
                    style={{ backgroundColor: person.color }}
                  >
                    {person.initials}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-display text-[23px] leading-tight text-cocoa">{person.name}</h3>
                  <p className="mt-1 text-[12px] font-bold uppercase tracking-[0.1em] text-berry">{person.role}</p>
                  <p className="mt-3 text-[14px] leading-relaxed text-cocoa-soft">{person.text}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="wrap pt-20 md:pt-28">
        <Reveal>
          <div className="grain relative overflow-hidden rounded-[36px] bg-[linear-gradient(125deg,#2b1814_0%,#3d201b_48%,#6d1f36_100%)] px-7 py-12 text-paper shadow-lift sm:px-12 md:py-16 lg:px-16">
            <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 size-[380px] rounded-full bg-[radial-gradient(circle,rgba(213,176,106,0.3),transparent_65%)]" />
            <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-gold">Попробуйте сами</p>
                <h2 className="mt-4 font-display text-[34px] leading-[1.07] tracking-[-0.015em] sm:text-[46px]">
                  Соберите торт, который
                  <br />
                  <span className="text-gold">расскажет вашу историю</span>
                </h2>
                <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-paper/70">
                  Начните с готового пресета или соберите всё с нуля — в конструкторе
                  это занимает не больше пяти минут.
                </p>
              </div>
              <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row lg:flex-col xl:flex-row">
                <Button asChild size="lg" className="h-14 bg-gold px-8 text-cocoa shadow-none hover:bg-[#e2c07f]">
                  <Link href="/constructor">
                    Открыть конструктор
                    <ArrowRight className="size-[18px]" />
                  </Link>
                </Button>
                <Button asChild variant="ghostLight" size="lg" className="h-14 border border-paper/25 px-7">
                  <Link href="/catalog">Смотреть каталог</Link>
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
