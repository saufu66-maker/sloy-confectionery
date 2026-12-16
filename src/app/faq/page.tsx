import type { Metadata } from "next";
import { absoluteUrl } from "@/lib/site";
import Link from "next/link";
import { ArrowRight, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { FaqAccordion } from "@/components/faq/faq-accordion";
import { BRAND, FAQ_ITEMS } from "@/lib/content";

export const metadata: Metadata = {
  title: "Вопросы и ответы",
  description:
    "Ответы на частые вопросы о заказе тортов в СЛОЙ: сроки, конструктор, аллергии, доставка, хранение, оплата, изменения в заказе и детские торты.",
  alternates: { canonical: absoluteUrl("/faq") },
};

export default function FaqPage() {
  return (
    <div className="relative overflow-hidden pb-10">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-36 top-0 size-[440px] rounded-full bg-[radial-gradient(circle,rgba(213,176,106,0.22),transparent_65%)]" />
        <div className="absolute -right-32 top-[40%] size-[460px] rounded-full bg-[radial-gradient(circle,rgba(163,44,78,0.08),transparent_65%)]" />
      </div>

      <section className="wrap pt-10 md:pt-14">
        <div className="max-w-3xl">
          <p className="eyebrow">Помощь</p>
          <h1 className="mt-4 font-display text-[40px] leading-[1.04] tracking-[-0.02em] text-cocoa sm:text-[52px] lg:text-[58px]">
            Вопросы и ответы
            <br />
            <span className="text-berry">о тортах и заказах</span>
          </h1>
          <p className="mt-5 max-w-2xl text-[16px] leading-relaxed text-cocoa-soft md:text-[17px]">
            Собрали десять вопросов, которые чаще всего задают перед первым заказом.
            Если не нашли свой — позвоните или напишите, ответит живой кондитер.
          </p>
        </div>

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:gap-12">
          {/* Боковая колонка */}
          <aside className="lg:sticky lg:top-24">
            <div className="grid gap-4">
              <div className="grain relative overflow-hidden rounded-[28px] bg-cocoa p-6 text-paper shadow-lift sm:p-7">
                <div aria-hidden="true" className="pointer-events-none absolute -right-14 -top-16 size-44 rounded-full bg-[radial-gradient(circle,rgba(213,176,106,0.3),transparent_65%)]" />
                <p className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-gold">Остались вопросы?</p>
                <h2 className="mt-3 font-display text-[26px] leading-[1.12]">
                  Кондитер на связи
                  <br />
                  каждый день
                </h2>
                <p className="mt-3 text-[13.5px] leading-relaxed text-paper/70">
                  {BRAND.hours}. В сезон праздников отвечаем чуть дольше — до 30 минут.
                </p>
                <div className="mt-5 grid gap-2.5">
                  <a
                    href={`tel:${BRAND.phoneHref}`}
                    className="flex items-center gap-3 rounded-2xl bg-paper/10 px-4 py-3 text-[14px] font-semibold text-paper transition-colors hover:bg-paper/18"
                  >
                    <Phone className="size-4 text-gold" />
                    {BRAND.phoneDisplay}
                  </a>
                  <a
                    href={BRAND.telegram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 rounded-2xl bg-paper/10 px-4 py-3 text-[14px] font-semibold text-paper transition-colors hover:bg-paper/18"
                  >
                    <MessageCircle className="size-4 text-gold" />
                    Написать в Telegram
                  </a>
                </div>
              </div>

              <div className="rounded-[24px] border border-cocoa/10 bg-paper p-5 shadow-soft">
                <p className="font-display text-[20px] leading-tight text-cocoa">Готовы попробовать?</p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-cocoa-soft">
                  Соберите торт в конструкторе — цена пересчитается сразу, без звонков.
                </p>
                <Button asChild className="mt-4 w-full">
                  <Link href="/constructor">
                    Собрать торт
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </aside>

          <Reveal>
            <div className="rounded-[30px] border border-cocoa/10 bg-paper px-5 py-3 shadow-card sm:px-8 sm:py-4">
              <FaqAccordion items={FAQ_ITEMS} defaultOpen={FAQ_ITEMS[0]?.id} />
            </div>
            <p className="mt-5 px-2 text-[12.5px] leading-relaxed text-cocoa-mute">
              Информация на странице носит справочный характер. Условия конкретного заказа
              кондитер подтверждает при звонке. См. также{" "}
              <Link href="/privacy" className="font-semibold text-cocoa underline decoration-cocoa/25 underline-offset-2 hover:text-berry">
                политику обработки персональных данных
              </Link>
              .
            </p>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
