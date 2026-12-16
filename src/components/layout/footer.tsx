import Link from "next/link";
import { ArrowUpRight, Clock, MapPin, Phone, Send } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { BRAND } from "@/lib/content";

const COLUMNS: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: "Торты",
    links: [
      { href: "/constructor", label: "Собрать свой торт" },
      { href: "/catalog", label: "Готовые коллекции" },
      { href: "/catalog?occasion=wedding", label: "Свадебные" },
      { href: "/catalog?occasion=kids", label: "Детские" },
      { href: "/catalog?occasion=corporate", label: "Корпоративные" },
    ],
  },
  {
    title: "Студия",
    links: [
      { href: "/about", label: "О кондитерской" },
      { href: "/faq", label: "Вопросы и ответы" },
      { href: "/contacts", label: "Контакты и шоурум" },
      { href: "/admin", label: "Панель кондитера" },
    ],
  },
];

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="grain relative overflow-hidden bg-cocoa text-paper">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-24 select-none font-display text-[34vw] leading-none text-paper/[0.035] md:text-[24vw]"
      >
        слой
      </div>
      <div className="wrap relative z-10 pb-10 pt-16 md:pb-12 md:pt-20">
        <div className="grid gap-12 lg:grid-cols-[1.15fr_1fr_1fr_1.1fr]">
          <div className="max-w-sm">
            <Logo tone="dark" withTagline />
            <p className="mt-5 text-[15px] leading-relaxed text-paper/65">
              Кондитерская, где торт собирают по слоям — от бисквита до последней ягоды.
              Печём в Москве, привозим в термобоксе, отвечаем за каждый слой.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <ButtonLink href="/constructor" label="Собрать торт" gold />
              <a
                href={BRAND.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-paper/20 px-5 text-sm font-semibold text-paper transition-colors hover:border-paper/45 hover:bg-paper/5"
              >
                <Send className="size-4" />
                Telegram
              </a>
            </div>
          </div>

          {COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className="text-[11.5px] font-bold uppercase tracking-[0.18em] text-gold">{column.title}</h2>
              <ul className="mt-5 space-y-3">
                {column.links.map((link) => (
                  <li key={link.href + link.label}>
                    <Link
                      href={link.href}
                      className="group inline-flex items-center gap-1 text-[15px] text-paper/72 transition-colors hover:text-paper"
                    >
                      {link.label}
                      <ArrowUpRight className="size-3.5 opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-70" />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div>
            <h2 className="text-[11.5px] font-bold uppercase tracking-[0.18em] text-gold">Связаться</h2>
            <ul className="mt-5 space-y-4 text-[15px] text-paper/72">
              <li>
                <a
                  href={`tel:${BRAND.phoneHref}`}
                  className="inline-flex items-center gap-3 font-semibold text-paper transition-colors hover:text-gold"
                >
                  <Phone className="size-4 text-gold" />
                  {BRAND.phoneDisplay}
                </a>
              </li>
              <li className="flex gap-3">
                <MapPin className="mt-1 size-4 shrink-0 text-gold" />
                <span>
                  {BRAND.address}
                  <br />
                  <span className="text-paper/45">{BRAND.metro}</span>
                </span>
              </li>
              <li className="flex gap-3">
                <Clock className="mt-1 size-4 shrink-0 text-gold" />
                <span>
                  {BRAND.hours}
                  <br />
                  <span className="text-paper/45">{BRAND.pickupHours}</span>
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-paper/12 pt-6 text-[12.5px] text-paper/45 md:flex-row md:items-center md:justify-between">
          <p>© {year} Кондитерская «СЛОЙ». {BRAND.legal}</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/privacy" className="transition-colors hover:text-paper">
              Политика конфиденциальности
            </Link>
            <span className="hidden md:inline">Оплата картой, СБП или при получении</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

function ButtonLink({ href, label, gold }: { href: string; label: string; gold?: boolean }) {
  return (
    <Link
      href={href}
      className={
        gold
          ? "inline-flex h-11 items-center gap-2 rounded-full bg-gold px-5 text-sm font-semibold text-cocoa transition-all duration-200 hover:bg-[#e2c07f] active:scale-[0.97]"
          : "inline-flex h-11 items-center gap-2 rounded-full bg-berry px-5 text-sm font-semibold text-paper"
      }
    >
      {label}
      <ArrowUpRight className="size-4" />
    </Link>
  );
}
