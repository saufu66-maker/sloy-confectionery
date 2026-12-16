import type { Metadata } from "next";
import { absoluteUrl } from "@/lib/site";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Store,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { ContactForm } from "@/components/contacts/contact-form";
import { BRAND } from "@/lib/content";

export const metadata: Metadata = {
  title: "Контакты",
  description:
    "Кондитерская СЛОЙ в Москве: ул. Малая Бронная, 12. Телефон +7 (495) 120-24-16, ежедневно с 09:00 до 21:00. Доставка по Москве в термобоксах и самовывоз.",
  alternates: { canonical: absoluteUrl("/contacts") },
};

const CONTACT_CARDS = [
  {
    icon: Phone,
    label: "Телефон",
    value: BRAND.phoneDisplay,
    hint: "Ответим в течение 15 минут в рабочее время",
    href: `tel:${BRAND.phoneHref}`,
  },
  {
    icon: Mail,
    label: "Почта",
    value: BRAND.email,
    hint: "Для заказов, референсов и сотрудничества",
    href: `mailto:${BRAND.email}`,
  },
  {
    icon: Send,
    label: "Telegram",
    value: "@sloy_cake",
    hint: "Самый быстрый способ прислать фото торта",
    href: BRAND.telegram,
  },
  {
    icon: MessageCircle,
    label: "WhatsApp",
    value: "Написать в WhatsApp",
    hint: "На том же номере, что и телефон",
    href: BRAND.whatsapp,
  },
];

export default function ContactsPage() {
  return (
    <div className="relative overflow-hidden pb-10">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-36 top-0 size-[460px] rounded-full bg-[radial-gradient(circle,rgba(213,176,106,0.22),transparent_65%)]" />
        <div className="absolute -right-32 top-[35%] size-[460px] rounded-full bg-[radial-gradient(circle,rgba(163,44,78,0.08),transparent_65%)]" />
      </div>

      <section className="wrap pt-10 md:pt-14">
        <div className="max-w-3xl">
          <p className="eyebrow">Контакты</p>
          <h1 className="mt-4 font-display text-[40px] leading-[1.04] tracking-[-0.02em] text-cocoa sm:text-[52px] lg:text-[58px]">
            Заходите за кофе
            <br />
            <span className="text-berry">и куском торта</span>
          </h1>
          <p className="mt-5 max-w-2xl text-[16px] leading-relaxed text-cocoa-soft md:text-[17px]">
            Кондитерская находится в центре Москвы, в пяти минутах от метро «Маяковская».
            Здесь можно забрать заказ, попробовать новые вкусы или просто обсудить торт
            с кондитером за чашкой кофе.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          {/* Контактные карточки */}
          <div className="grid gap-4 sm:grid-cols-2">
            <Reveal className="sm:col-span-2">
              <div className="rounded-[28px] border border-cocoa/10 bg-paper p-6 shadow-soft sm:p-7">
                <div className="flex items-start gap-4">
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-berry text-paper">
                    <MapPin className="size-[22px]" />
                  </span>
                  <div>
                    <p className="text-[11.5px] font-bold uppercase tracking-[0.12em] text-berry">Адрес кондитерской</p>
                    <p className="mt-1.5 font-display text-[26px] leading-tight text-cocoa">{BRAND.address}</p>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-cocoa-soft">
                      {BRAND.metro}. {BRAND.hours}. {BRAND.pickupHours}.
                    </p>
                  </div>
                </div>
                <div className="mt-5 grid gap-3 border-t border-cocoa/10 pt-5 text-[13.5px] sm:grid-cols-2">
                  <div className="flex items-start gap-2.5">
                    <Clock className="mt-0.5 size-4 shrink-0 text-berry" />
                    <p className="leading-relaxed text-cocoa-soft">
                      <span className="font-semibold text-cocoa">Пн–Вс:</span> 09:00–21:00
                      <br />
                      кухня принимает заказы до 20:00
                    </p>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Store className="mt-0.5 size-4 shrink-0 text-berry" />
                    <p className="leading-relaxed text-cocoa-soft">
                      <span className="font-semibold text-cocoa">Самовывоз:</span> ежедневно
                      <br />
                      до 20:30, бесплатно
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>

            {CONTACT_CARDS.map((card, index) => {
              const Icon = card.icon;
              const external = card.href.startsWith("http");
              return (
                <Reveal key={card.label} delay={0.05 + index * 0.05}>
                  <a
                    href={card.href}
                    target={external ? "_blank" : undefined}
                    rel={external ? "noopener noreferrer" : undefined}
                    className="group flex h-full flex-col rounded-[24px] border border-cocoa/10 bg-paper p-5 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-berry/30 hover:shadow-card"
                  >
                    <span className="grid size-10 place-items-center rounded-xl bg-sand text-berry transition-colors group-hover:bg-berry group-hover:text-paper">
                      <Icon className="size-[18px]" />
                    </span>
                    <p className="mt-4 text-[11.5px] font-bold uppercase tracking-[0.1em] text-cocoa-mute">
                      {card.label}
                    </p>
                    <p className="mt-1 font-semibold leading-snug text-cocoa">{card.value}</p>
                    <p className="mt-1.5 text-[12.5px] leading-relaxed text-cocoa-mute">{card.hint}</p>
                  </a>
                </Reveal>
              );
            })}
          </div>

          {/* Стилизованная карта */}
          <Reveal delay={0.1}>
            <div className="grain relative h-full min-h-[420px] overflow-hidden rounded-[30px] border border-cocoa/10 bg-[#ece3d6] shadow-card">
              <svg
                aria-hidden="true"
                viewBox="0 0 600 620"
                preserveAspectRatio="xMidYMid slice"
                className="absolute inset-0 h-full w-full"
              >
                <rect width="600" height="620" fill="#ece3d6" />
                {/* кварталы */}
                <g fill="#e2d6c5" stroke="#d8cab6" strokeWidth="1.5">
                  <rect x="40" y="40" width="150" height="120" rx="10" />
                  <rect x="230" y="36" width="170" height="100" rx="10" />
                  <rect x="440" y="40" width="130" height="150" rx="10" />
                  <rect x="36" y="220" width="160" height="150" rx="10" />
                  <rect x="236" y="226" width="130" height="100" rx="10" />
                  <rect x="420" y="250" width="150" height="120" rx="10" />
                  <rect x="50" y="440" width="170" height="140" rx="10" />
                  <rect x="296" y="420" width="120" height="160" rx="10" />
                  <rect x="440" y="450" width="130" height="130" rx="10" />
                </g>
                {/* парк */}
                <path d="M430 42h136v144h-60c-36 0-76-44-76-80z" fill="#cfd6bd" />
                <g fill="#b9c4a4">
                  <circle cx="480" cy="90" r="18" />
                  <circle cx="515" cy="120" r="24" />
                  <circle cx="460" cy="140" r="15" />
                  <circle cx="530" cy="70" r="14" />
                </g>
                {/* улицы */}
                <g stroke="#f6f0e6" strokeLinecap="round" fill="none">
                  <path d="M0 190h600" strokeWidth="28" />
                  <path d="M0 398h600" strokeWidth="24" />
                  <path d="M208 0v620" strokeWidth="22" />
                  <path d="M392 0v620" strokeWidth="26" />
                  <path d="M20 560 600 480" strokeWidth="16" />
                  <path d="M70 300 420 0" strokeWidth="12" />
                </g>
                <g stroke="#e0d3c0" strokeWidth="1.5" strokeDasharray="8 10" fill="none">
                  <path d="M0 190h600" />
                  <path d="M0 398h600" />
                  <path d="M392 0v620" />
                </g>
                {/* метка */}
                <g transform="translate(392 398)">
                  <circle r="58" fill="#a32c4e" opacity="0.12" />
                  <circle r="38" fill="#a32c4e" opacity="0.18" />
                  <path
                    d="M0-38c-15 0-27 11.5-27 26 0 19 27 44 27 44s27-25 27-44c0-14.5-12-26-27-26z"
                    fill="#a32c4e"
                    stroke="#fcf8f2"
                    strokeWidth="4"
                  />
                  <circle cy="-12" r="9" fill="#fcf8f2" />
                </g>
              </svg>

              {/* подписи */}
              <div className="absolute left-5 top-5 rounded-2xl border border-white/70 bg-paper/90 px-4 py-3 shadow-soft backdrop-blur">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-berry">Мы здесь</p>
                <p className="mt-1 font-display text-[19px] leading-tight text-cocoa">СЛОЙ · Малая Бронная, 12</p>
                <p className="mt-0.5 text-[12px] text-cocoa-soft">5 минут от метро «Маяковская»</p>
              </div>
              <div className="absolute right-5 top-5 -rotate-3 rounded-xl border border-cocoa/10 bg-paper/90 px-3 py-1.5 text-[11px] font-semibold text-cocoa-soft shadow-soft">
                Садовая-Кудринская ул.
              </div>
              <div className="absolute bottom-24 left-6 rotate-[-4deg] rounded-xl border border-cocoa/10 bg-paper/90 px-3 py-1.5 text-[11px] font-semibold text-cocoa-soft shadow-soft">
                ул. Малая Бронная
              </div>
              <div className="absolute left-5 right-5 bottom-5 flex flex-col gap-2 rounded-2xl border border-white/70 bg-paper/92 px-4 py-3 text-[12.5px] leading-relaxed text-cocoa-soft shadow-soft backdrop-blur sm:flex-row sm:items-center sm:justify-between">
                <span className="flex items-center gap-2">
                  <MapPin className="size-4 shrink-0 text-berry" />
                  Вход со стороны улицы, вывеска с тортом.
                </span>
                <a
                  href="https://yandex.ru/maps/?text=Москва,%20улица%20Малая%20Бронная,%2012"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-berry hover:text-berry-dark"
                >
                  Открыть в картах
                  <ArrowRight className="size-3.5" />
                </a>
              </div>
              {["М", "А", "Я", "К", "О", "В", "С", "К", "А", "Я"].map((letter, i) => (
                <span
                  key={i}
                  aria-hidden="true"
                  className="absolute font-display text-[12px] font-bold text-cocoa/25"
                  style={{ left: `${14 + i * 5.4}%`, top: "69.5%" }}
                >
                  {letter}
                </span>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Доставка + форма */}
      <section className="wrap pt-20 md:pt-24">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
          <Reveal>
            <p className="eyebrow">Доставка и самовывоз</p>
            <h2 className="mt-4 font-display text-[32px] leading-[1.08] tracking-[-0.015em] text-cocoa sm:text-[40px]">
              Привезём бережно
              <br />
              <span className="text-cocoa-mute">в термобоксе</span>
            </h2>
            <div className="mt-7 space-y-4">
              <div className="flex gap-4 rounded-[24px] border border-cocoa/10 bg-paper p-5 shadow-soft">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-sand text-berry">
                  <Truck className="size-5" />
                </span>
                <div>
                  <h3 className="font-semibold text-cocoa">Курьером по Москве</h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-cocoa-soft">
                    В пределах МКАД, ежедневно с 10:00 до 20:00. Бесплатно при заказе от 5 000 ₽,
                    иначе 490 ₽. Температура в боксе +2…+6 °C.
                  </p>
                </div>
              </div>
              <div className="flex gap-4 rounded-[24px] border border-cocoa/10 bg-paper p-5 shadow-soft">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-sand text-berry">
                  <Store className="size-5" />
                </span>
                <div>
                  <h3 className="font-semibold text-cocoa">Самовывоз</h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-cocoa-soft">
                    {BRAND.addressShort}, ежедневно до 20:30. Бесплатно. Можно забрать
                    в удобный интервал из оформления заказа.
                  </p>
                </div>
              </div>
              <div className="flex gap-4 rounded-[24px] border border-cocoa/10 bg-paper p-5 shadow-soft">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-sand text-berry">
                  <Clock className="size-5" />
                </span>
                <div>
                  <h3 className="font-semibold text-cocoa">Срочные заказы</h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-cocoa-soft">
                    Если торт нужен завтра — выберите срочный заказ в конструкторе.
                    Доступность слота подтвердит кондитер при звонке.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <p className="eyebrow">Обратная связь</p>
            <h2 className="mt-4 font-display text-[32px] leading-[1.08] tracking-[-0.015em] text-cocoa sm:text-[40px]">
              Напишите нам
            </h2>
            <p className="mt-3 max-w-xl text-[14.5px] leading-relaxed text-cocoa-soft">
              Нестандартный дизайн, большая свадьба, аллергии или корпоративный заказ
              на 200 человек — расскажите о задаче, и мы предложим решение.
            </p>
            <div className="mt-6">
              <ContactForm />
            </div>
          </Reveal>
        </div>

        <Reveal className="mt-16">
          <div className="flex flex-col items-center justify-between gap-5 rounded-[28px] border border-cocoa/10 bg-paper px-6 py-7 text-center shadow-soft sm:flex-row sm:text-left sm:px-8">
            <div>
              <h2 className="font-display text-[26px] leading-tight text-cocoa">Хотите сразу увидеть свой торт?</h2>
              <p className="mt-1.5 text-[14px] text-cocoa-soft">
                Соберите его в 3D-конструкторе — это бесплатно и ни к чему не обязывает.
              </p>
            </div>
            <Button asChild size="lg" className="h-13 shrink-0 px-7">
              <Link href="/constructor">
                Собрать торт
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
