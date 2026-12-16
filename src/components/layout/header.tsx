"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, Phone } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog";
import { BRAND } from "@/lib/content";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/constructor", label: "Конструктор" },
  { href: "/catalog", label: "Каталог" },
  { href: "/about", label: "О нас" },
  { href: "/faq", label: "Вопросы" },
  { href: "/contacts", label: "Контакты" },
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const onConstructor = isActive(pathname, "/constructor");

  return (
    <header className="sticky top-0 z-40">
      <div className="hidden bg-cocoa text-paper/80 md:block">
        <div className="wrap flex h-9 items-center justify-between text-[11.5px] font-medium tracking-[0.02em]">
          <p>
            Доставка по Москве бесплатно от 5 000 ₽ <span className="mx-2 text-paper/30">·</span>{" "}
            Самовывоз с Малой Бронной
          </p>
          <p className="flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-[#8fbf8a]" />
            Принимаем срочные заказы за 24 часа
          </p>
        </div>
      </div>

      <div
        className={cn(
          "border-b transition-[background-color,border-color,box-shadow] duration-300",
          scrolled
            ? "border-cocoa/10 bg-cream/88 shadow-[0_10px_30px_-24px_rgba(36,21,18,0.5)] backdrop-blur-xl"
            : "border-transparent bg-cream/70 backdrop-blur-md",
        )}
      >
        <div className="wrap flex h-[68px] items-center justify-between gap-6">
          <Logo />

          <nav aria-label="Основная навигация" className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => {
              const active = isActive(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative rounded-full px-4 py-2 text-[14px] font-semibold transition-colors",
                    active ? "text-cocoa" : "text-cocoa-soft hover:text-cocoa",
                  )}
                >
                  {link.label}
                  <span
                    className={cn(
                      "absolute bottom-0.5 left-1/2 h-[2px] -translate-x-1/2 rounded-full bg-berry transition-all duration-300",
                      active ? "w-5 opacity-100" : "w-0 opacity-0",
                    )}
                  />
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={`tel:${BRAND.phoneHref}`}
              className="hidden items-center gap-2 rounded-full px-3 py-2 text-[13.5px] font-semibold text-cocoa transition-colors hover:text-berry xl:flex"
            >
              <Phone className="size-4 text-berry" />
              {BRAND.phoneDisplay}
            </a>
            {!onConstructor && (
              <Button asChild size="md" className="hidden sm:inline-flex">
                <Link href="/constructor">
                  Собрать торт
                  <ArrowUpRight className="size-4" />
                </Link>
              </Button>
            )}
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <button
                  type="button"
                  className="grid size-11 place-items-center rounded-full border border-cocoa/15 bg-paper/70 text-cocoa transition-colors hover:bg-paper lg:hidden"
                  aria-label="Открыть меню"
                >
                  <Menu className="size-5" />
                </button>
              </DialogTrigger>
              <DialogContent title="Меню" description="Навигация по сайту" side="right" className="bg-cream">
                <div className="flex items-center justify-between pr-10">
                  <Logo href={null} withTagline />
                </div>
                <nav aria-label="Мобильная навигация" className="mt-10 flex flex-col gap-1">
                  {NAV_LINKS.map((link, index) => {
                    const active = isActive(pathname, link.href);
                    return (
                      <DialogClose asChild key={link.href}>
                        <Link
                          href={link.href}
                          className={cn(
                            "flex items-center justify-between rounded-2xl px-4 py-3.5 font-display text-[24px] transition-colors",
                            active ? "bg-berry/10 text-berry" : "text-cocoa hover:bg-sand/60",
                          )}
                        >
                          {link.label}
                          <span className="font-sans text-xs font-semibold text-cocoa-mute">
                            0{index + 1}
                          </span>
                        </Link>
                      </DialogClose>
                    );
                  })}
                </nav>
                <div className="mt-auto space-y-4 pt-10">
                  <Button asChild size="lg" className="w-full">
                    <Link href="/constructor" onClick={() => setOpen(false)}>
                      Собрать торт
                      <ArrowUpRight className="size-4" />
                    </Link>
                  </Button>
                  <div className="space-y-1 text-sm text-cocoa-soft">
                    <a href={`tel:${BRAND.phoneHref}`} className="block font-semibold text-cocoa">
                      {BRAND.phoneDisplay}
                    </a>
                    <p>{BRAND.hours}</p>
                    <p>{BRAND.address}</p>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>
    </header>
  );
}
