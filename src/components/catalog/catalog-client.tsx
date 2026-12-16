"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { CakeCard } from "@/components/catalog/cake-card";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import {
  CATALOG_CAKES,
  CATALOG_FLAVORS,
  CATALOG_OCCASIONS,
  CATALOG_PRICES,
  CATALOG_SIZES,
} from "@/lib/catalog";
import { calculatePrice, formatPrice } from "@/lib/pricing";
import { normalizeConfig } from "@/store/constructor-store";
import { useOrdersStore } from "@/store/orders-store";
import type { CatalogCake } from "@/lib/types";
import { cn } from "@/lib/utils";

const SORTS = [
  { id: "popular", label: "Популярные" },
  { id: "price-asc", label: "Сначала дешевле" },
  { id: "price-desc", label: "Сначала дороже" },
  { id: "rating", label: "По рейтингу" },
] as const;

type SortId = (typeof SORTS)[number]["id"];

interface Filters {
  occasion: string;
  flavor: string;
  size: string;
  price: string;
  q: string;
  sort: SortId;
}

const DEFAULTS: Filters = {
  occasion: "all",
  flavor: "all",
  size: "all",
  price: "all",
  q: "",
  sort: "popular",
};

function parseFilters(params: URLSearchParams): Filters {
  const sortRaw = params.get("sort") ?? "popular";
  return {
    occasion: params.get("occasion") ?? "all",
    flavor: params.get("flavor") ?? "all",
    size: params.get("size") ?? "all",
    price: params.get("price") ?? "all",
    q: params.get("q") ?? "",
    sort: SORTS.some((s) => s.id === sortRaw) ? (sortRaw as SortId) : "popular",
  };
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
  active: activeProp,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { id: string; label: string }[];
  active?: boolean;
}) {
  const active = activeProp ?? value !== "all";
  return (
    <label className="relative block min-w-0">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          "h-11 w-full cursor-pointer appearance-none truncate rounded-full border bg-paper pl-4 pr-9 text-[13px] font-semibold outline-none transition-colors focus-visible:border-berry focus-visible:ring-2 focus-visible:ring-berry/25",
          active
            ? "border-berry/45 bg-[#fdf6f3] text-berry"
            : "border-cocoa/15 text-cocoa-soft hover:border-cocoa/35 hover:text-cocoa",
        )}
      >
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
      <svg
        aria-hidden="true"
        viewBox="0 0 12 8"
        className={cn(
          "pointer-events-none absolute right-3.5 top-1/2 h-2 w-3 -translate-y-1/2",
          active ? "text-berry" : "text-cocoa-mute",
        )}
      >
        <path d="M1 1.5 6 6.5l5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </label>
  );
}

export function CatalogClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const overrides = useOrdersStore((state) => state.overrides);
  const ordersHydrated = useOrdersStore((state) => state.hydrated);
  const effectiveOverrides = useMemo(
    () => (ordersHydrated ? overrides : {}),
    [ordersHydrated, overrides],
  );

  const filters = useMemo(() => parseFilters(new URLSearchParams(searchParams.toString())), [searchParams]);
  const [query, setQuery] = useState(filters.q);
  const [prevUrlQuery, setPrevUrlQuery] = useState(filters.q);

  // Синхронизируем поле поиска с URL (кнопка «назад», сброс фильтров), не сбрасывая пробелы при вводе.
  if (prevUrlQuery !== filters.q) {
    setPrevUrlQuery(filters.q);
    if (filters.q !== query.trim()) setQuery(filters.q);
  }

  const setFilter = (key: keyof Filters, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    const defaultValue = DEFAULTS[key];
    if (value === defaultValue || value === "") params.delete(key);
    else params.set(key, value);
    const qs = params.toString();
    router.replace(qs ? `/catalog?${qs}` : "/catalog", { scroll: false });
  };

  // Поиск с небольшой задержкой, чтобы не спамить историю
  useEffect(() => {
    if (query === filters.q) return;
    const handle = window.setTimeout(() => {
      setFilter("q", query.trim());
    }, 350);
    return () => window.clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const enriched = useMemo(
    () =>
      CATALOG_CAKES.map((cake) => {
        const config = normalizeConfig(cake.config, effectiveOverrides);
        const breakdown = calculatePrice(config, effectiveOverrides);
        const unavailable = config.sponge !== cake.config.sponge ||
          config.filling !== cake.config.filling ||
          config.cream !== cake.config.cream ||
          config.coating !== cake.config.coating ||
          config.decor.length !== cake.config.decor.length ||
          config.topper !== cake.config.topper;
        return { cake, price: breakdown.subtotal, unavailable };
      }),
    [effectiveOverrides],
  );

  const filtered = useMemo(() => {
    const priceRange = CATALOG_PRICES.find((item) => item.id === filters.price) ?? CATALOG_PRICES[0];
    const needle = filters.q.trim().toLowerCase();
    const list = enriched.filter(({ cake, price }) => {
      if (filters.occasion !== "all" && cake.occasion !== filters.occasion) return false;
      if (filters.flavor !== "all" && cake.flavor !== filters.flavor) return false;
      if (filters.size !== "all" && cake.config.size !== filters.size) return false;
      if (filters.price !== "all" && (price < priceRange.min || price > priceRange.max)) return false;
      if (needle) {
        const haystack = `${cake.name} ${cake.tagline} ${cake.flavorLabel} ${cake.description}`.toLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      switch (filters.sort) {
        case "price-asc":
          return a.price - b.price;
        case "price-desc":
          return b.price - a.price;
        case "rating":
          return b.cake.rating - a.cake.rating || b.cake.reviews - a.cake.reviews;
        case "popular":
        default:
          return Number(Boolean(b.cake.badge)) - Number(Boolean(a.cake.badge)) || b.cake.reviews - a.cake.reviews;
      }
    });
  }, [enriched, filters]);

  const activeCount = [
    filters.occasion !== "all",
    filters.flavor !== "all",
    filters.size !== "all",
    filters.price !== "all",
    filters.q.trim() !== "",
  ].filter(Boolean).length;

  const reset = () => {
    setQuery("");
    router.replace("/catalog", { scroll: false });
  };

  const minPrice = Math.min(...CATALOG_CAKES.map((cake) => cake.price));

  return (
    <div className="relative pb-20">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-32 top-0 size-[420px] rounded-full bg-[radial-gradient(circle,rgba(213,176,106,0.2),transparent_65%)]" />
        <div className="absolute -right-32 top-40 size-[460px] rounded-full bg-[radial-gradient(circle,rgba(163,44,78,0.09),transparent_65%)]" />
      </div>

      <div className="wrap pt-9 md:pt-12">
        {/* Заголовок */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="eyebrow">Коллекция тортов</p>
            <h1 className="mt-3 font-display text-[38px] leading-[1.04] tracking-[-0.02em] text-cocoa sm:text-[48px] lg:text-[54px]">
              Готовые идеи, которые
              <br />
              <span className="text-berry">легко сделать своими</span>
            </h1>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-cocoa-soft">
              Восемь фирменных тортов кондитерской. Любой можно заказать как есть
              или открыть в конструкторе и поменять вкус, декор и надпись.
              Цены — от {formatPrice(minPrice)}.
            </p>
          </div>
          <Button asChild variant="outline" size="lg" className="hidden h-12 shrink-0 px-6 lg:inline-flex">
            <Link href="/constructor">
              Собрать с нуля
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>

        {/* Панель фильтров */}
        <div className="sticky top-[68px] z-20 mt-8 rounded-[26px] border border-cocoa/10 bg-paper/88 p-4 shadow-soft backdrop-blur-xl sm:p-5">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            {/* Повод */}
            <div className="no-scrollbar -mx-1 flex items-center gap-1.5 overflow-x-auto px-1" role="group" aria-label="Повод">
              {CATALOG_OCCASIONS.map((occasion) => {
                const active = filters.occasion === occasion.id;
                return (
                  <button
                    key={occasion.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter("occasion", occasion.id)}
                    className={cn(
                      "shrink-0 rounded-full border px-3.5 py-2 text-[12.5px] font-semibold transition-all duration-200 active:scale-95",
                      active
                        ? "border-cocoa bg-cocoa text-paper"
                        : "border-cocoa/12 bg-cream/60 text-cocoa-soft hover:border-cocoa/30 hover:text-cocoa",
                    )}
                  >
                    {occasion.label}
                  </button>
                );
              })}
            </div>

            {/* Поиск */}
            <div className="relative w-full xl:w-[240px]">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-cocoa-mute" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Поиск по названию…"
                aria-label="Поиск по каталогу"
                className="h-11 w-full rounded-full border border-cocoa/15 bg-paper pl-10 pr-9 text-[13px] text-cocoa outline-none transition-colors placeholder:text-cocoa-mute focus-visible:border-berry focus-visible:ring-2 focus-visible:ring-berry/25"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Очистить поиск"
                  className="absolute right-3 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-full text-cocoa-mute hover:bg-sand hover:text-cocoa"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="mt-3 flex flex-col gap-3 border-t border-cocoa/10 pt-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:flex lg:flex-wrap lg:items-center">
              <FilterSelect
                label="Вкус"
                value={filters.flavor}
                onChange={(value) => setFilter("flavor", value)}
                options={CATALOG_FLAVORS}
              />
              <FilterSelect
                label="Размер"
                value={filters.size}
                onChange={(value) => setFilter("size", value)}
                options={CATALOG_SIZES}
              />
              <FilterSelect
                label="Цена"
                value={filters.price}
                onChange={(value) => setFilter("price", value)}
                options={CATALOG_PRICES.map(({ id, label }) => ({ id, label }))}
              />
              <FilterSelect
                label="Сортировка"
                value={filters.sort}
                onChange={(value) => setFilter("sort", value)}
                options={SORTS.map(({ id, label }) => ({ id, label }))}
                active={filters.sort !== "popular"}
              />
            </div>

            <div className="flex items-center justify-between gap-3 lg:justify-end">
              <span className="inline-flex items-center gap-2 text-[12.5px] font-medium text-cocoa-mute" aria-live="polite">
                <SlidersHorizontal className="size-3.5" />
                Найдено: {filtered.length} {filtered.length === 1 ? "торт" : filtered.length > 1 && filtered.length < 5 ? "торта" : "тортов"}
              </span>
              {activeCount > 0 && (
                <button
                  type="button"
                  onClick={reset}
                  className="inline-flex items-center gap-1.5 rounded-full border border-cocoa/15 px-3 py-1.5 text-[12px] font-semibold text-cocoa-soft transition-colors hover:border-cocoa/35 hover:text-cocoa"
                >
                  <RotateCcw className="size-3.5" />
                  Сбросить
                  <span className="grid size-4 place-items-center rounded-full bg-berry text-[10px] font-bold text-paper">
                    {activeCount}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Сетка */}
        {filtered.length > 0 ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {filtered.map(({ cake }, index) => (
              <Reveal key={cake.id} delay={Math.min(index, 4) * 0.05} className="h-full">
                <CakeCard cake={cake} className="h-full" />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="mt-8 flex flex-col items-center rounded-[32px] border border-dashed border-cocoa/20 bg-paper/70 px-6 py-16 text-center">
            <span className="grid size-16 place-items-center rounded-full bg-sand text-cocoa-soft">
              <Search className="size-6" />
            </span>
            <h2 className="mt-5 font-display text-[28px] leading-tight text-cocoa">
              С такими фильтрами ничего не нашлось
            </h2>
            <p className="mt-2.5 max-w-md text-[14px] leading-relaxed text-cocoa-soft">
              Попробуйте убрать часть условий — или соберите свой торт в конструкторе:
              там доступны все вкусы, размеры и декор.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button onClick={reset} className="h-12 px-6">
                <RotateCcw className="size-4" />
                Сбросить фильтры
              </Button>
              <Button asChild variant="outline" className="h-12 px-6">
                <Link href="/constructor">
                  Открыть конструктор
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
          </div>
        )}

        {/* Нижний баннер */}
        <div className="mt-14 grid gap-6 overflow-hidden rounded-[32px] border border-cocoa/10 bg-cocoa p-7 text-paper shadow-lift sm:p-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-gold">Не нашли подходящий?</p>
            <h2 className="mt-3 font-display text-[30px] leading-[1.1] sm:text-[38px]">
              Соберите торт с нуля — за 3–5 минут
            </h2>
            <p className="mt-3 max-w-lg text-[14.5px] leading-relaxed text-paper/70">
              Выбирайте ярусы, начинку, покрытие и декор. 3D-превью покажет результат,
              а стоимость пересчитается сразу.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row lg:justify-end">
            <Button asChild size="lg" className="h-13 bg-gold px-7 text-cocoa shadow-none hover:bg-[#e2c07f]">
              <Link href="/constructor">
                Собрать торт
                <ArrowRight className="size-[18px]" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CatalogGridSkeleton() {
  return (
    <div className="wrap pt-10" aria-busy="true">
      <div className="skeleton h-4 w-32 rounded-full" />
      <div className="skeleton mt-4 h-14 w-[80%] max-w-xl rounded-2xl" />
      <div className="skeleton mt-8 h-[140px] w-full rounded-[26px]" />
      <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="skeleton h-[460px] rounded-[28px]" />
        ))}
      </div>
    </div>
  );
}

export type { CatalogCake };
