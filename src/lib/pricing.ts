import {
  CANDLE_PRICE,
  COATINGS,
  CREAMS,
  DECOR_LIMIT,
  DECORS,
  DELIVERY_FEE,
  EXPRESS_MIN,
  EXPRESS_RATE,
  EXTRA_TIER,
  FILLINGS,
  FREE_DELIVERY_FROM,
  INSCRIPTION_PRICE,
  SIZE_BASE,
  SPONGES,
  TOPPERS,
  WEIGHTS,
} from "./menu";
import type {
  CakeConfig,
  DecorKind,
  DecorOption,
  DeliveryMethod,
  Menu,
  MenuOption,
  OptionCategory,
  Overrides,
  PriceBreakdown,
  PriceLine,
  TierCount,
} from "./types";

const nbsp = "\u00A0";

export function formatNumber(value: number): string {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, nbsp);
}

export function formatPrice(value: number): string {
  return `${formatNumber(value)}${nbsp}₽`;
}

export function round10(value: number): number {
  return Math.round(value / 10) * 10;
}

export function optionKey(category: OptionCategory, id: string): string {
  return `${category}:${id}`;
}

function applyOverrides<T extends MenuOption>(
  items: T[],
  category: OptionCategory,
  overrides: Overrides,
): T[] {
  return items.map((item) => {
    const override = overrides[optionKey(category, item.id)];
    if (!override) return item;
    return {
      ...item,
      price: override.price ?? item.price,
      available: override.available ?? item.available,
    };
  });
}

export function getMenu(overrides: Overrides = {}): Menu {
  return {
    sponges: applyOverrides(SPONGES, "sponge", overrides),
    fillings: applyOverrides(FILLINGS, "filling", overrides),
    creams: applyOverrides(CREAMS, "cream", overrides),
    coatings: applyOverrides(COATINGS, "coating", overrides),
    decors: applyOverrides(DECORS, "decor", overrides),
    toppers: applyOverrides(TOPPERS, "topper", overrides),
  };
}

export interface AdminCategory {
  id: OptionCategory;
  label: string;
  hint: string;
}

export const ADMIN_CATEGORIES: AdminCategory[] = [
  { id: "filling", label: "Начинки", hint: "Цена умножается на коэффициент ярусов" },
  { id: "sponge", label: "Бисквиты", hint: "Цена умножается на коэффициент ярусов" },
  { id: "coating", label: "Покрытия", hint: "Цена умножается на коэффициент ярусов" },
  { id: "cream", label: "Кремы", hint: "Цена умножается на коэффициент ярусов" },
  { id: "decor", label: "Декор", hint: "Фиксированная цена за элемент" },
  { id: "topper", label: "Топперы", hint: "Фиксированная цена за элемент" },
];

export function getCategoryOptions(menu: Menu, category: OptionCategory): MenuOption[] {
  switch (category) {
    case "sponge":
      return menu.sponges;
    case "filling":
      return menu.fillings;
    case "cream":
      return menu.creams;
    case "coating":
      return menu.coatings;
    case "decor":
      return menu.decors;
    case "topper":
      return menu.toppers.filter((topper) => topper.id !== "none");
  }
}

export function getDecorConstraint(
  decor: Pick<DecorOption, "minTiers" | "maxTiers">,
  tiers: TierCount,
): string | null {
  if (decor.minTiers && tiers < decor.minTiers) {
    return `Доступно для тортов от ${decor.minTiers} ярусов — нужен перепад высот`;
  }
  if (decor.maxTiers && tiers > decor.maxTiers) {
    return "Доступно только для одноярусного торта";
  }
  return null;
}

export function isDecorKindValid(kind: DecorKind, tiers: TierCount): boolean {
  const decor = DECORS.find((item) => item.kind === kind);
  if (!decor) return false;
  return getDecorConstraint(decor, tiers) === null;
}

export function filterValidDecor(decor: DecorKind[], tiers: TierCount): DecorKind[] {
  return decor.filter((kind) => isDecorKindValid(kind, tiers)).slice(0, DECOR_LIMIT);
}

export function calculatePrice(config: CakeConfig, overrides: Overrides = {}): PriceBreakdown {
  const menu = getMenu(overrides);
  const sponge = menu.sponges.find((item) => item.id === config.sponge) ?? menu.sponges[0];
  const filling = menu.fillings.find((item) => item.id === config.filling) ?? menu.fillings[0];
  const cream = menu.creams.find((item) => item.id === config.cream) ?? menu.creams[0];
  const coating = menu.coatings.find((item) => item.id === config.coating) ?? menu.coatings[0];
  const topper = menu.toppers.find((item) => item.id === config.topper) ?? menu.toppers[0];

  const tierIndex = Math.min(Math.max(config.tiers, 1), 3) - 1;
  const weightKg = WEIGHTS[config.size][tierIndex];
  const portions = Math.max(2, Math.round(weightKg / 0.16));

  const base = SIZE_BASE[config.size] + (config.tiers - 1) * EXTRA_TIER[config.size];
  const multiplier = 1 + (config.tiers - 1) * 0.35;
  const scaled = (price: number) => round10(price * multiplier);

  const lines: PriceLine[] = [
    {
      label: "Основа и ярусы",
      amount: base,
      hint: `${config.tiers} ${pluralTiers(config.tiers)} · диаметр ${config.size === "s" ? "16" : config.size === "m" ? "20" : "24"} см`,
    },
  ];

  const spongeAmount = scaled(sponge.price);
  if (spongeAmount > 0) {
    lines.push({ label: `Бисквит «${sponge.short}»`, amount: spongeAmount });
  }

  const fillingAmount = scaled(filling.price);
  if (fillingAmount > 0) {
    lines.push({ label: `Начинка «${filling.name}»`, amount: fillingAmount });
  }

  const creamAmount = scaled(cream.price);
  if (creamAmount > 0) {
    lines.push({ label: `Крем «${cream.name}»`, amount: creamAmount });
  }

  const coatingAmount = scaled(coating.price);
  if (coatingAmount > 0) {
    lines.push({ label: `Покрытие «${coating.name}»`, amount: coatingAmount });
  }

  const decors = config.decor
    .map((kind) => menu.decors.find((item) => item.kind === kind))
    .filter((item): item is DecorOption => Boolean(item));
  decors.forEach((decor) => {
    lines.push({ label: `Декор «${decor.name}»`, amount: decor.price });
  });

  if (config.inscription.enabled && config.inscription.text.trim().length > 0) {
    lines.push({ label: "Надпись на торте", amount: INSCRIPTION_PRICE });
  }

  if (config.candles > 0) {
    lines.push({
      label: `Свечи × ${config.candles}`,
      amount: config.candles * CANDLE_PRICE,
    });
  }

  if (topper.price > 0) {
    lines.push({ label: `Топпер «${topper.name}»`, amount: topper.price });
  }

  const preExpress = lines.reduce((sum, line) => sum + line.amount, 0);
  let expressFee = 0;

  if (config.urgency === "express") {
    expressFee = Math.max(EXPRESS_MIN, round10(preExpress * EXPRESS_RATE));
    lines.push({
      label: "Срочный заказ за 24 часа",
      amount: expressFee,
      hint: "+25% к стоимости торта",
    });
  }

  const subtotal = lines.reduce((sum, line) => sum + line.amount, 0);

  return { lines, subtotal, base, weightKg, portions, expressFee };
}

export function pluralTiers(tiers: number): string {
  if (tiers === 1) return "ярус";
  if (tiers >= 2 && tiers <= 4) return "яруса";
  return "ярусов";
}

/** Родительный падеж для конструкций «до 3 ярусов», «не более 2 ярусов». */
export function pluralTiersGenitive(tiers: number): string {
  return tiers === 1 ? "яруса" : "ярусов";
}

export function getDeliveryFee(subtotal: number, method: DeliveryMethod): number {
  if (method === "pickup") return 0;
  return subtotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE;
}

export function getConfigSummaryEntries(
  config: CakeConfig,
  overrides: Overrides = {},
): { label: string; value: string }[] {
  const menu = getMenu(overrides);
  const sponge = menu.sponges.find((item) => item.id === config.sponge);
  const filling = menu.fillings.find((item) => item.id === config.filling);
  const cream = menu.creams.find((item) => item.id === config.cream);
  const coating = menu.coatings.find((item) => item.id === config.coating);
  const topper = menu.toppers.find((item) => item.id === config.topper);
  const decors = config.decor
    .map((kind) => menu.decors.find((item) => item.kind === kind))
    .filter((item): item is DecorOption => Boolean(item));
  const breakdown = calculatePrice(config, overrides);

  return [
    { label: "Размер", value: `${config.tiers} ${pluralTiers(config.tiers)} · ≈ ${breakdown.weightKg.toFixed(1).replace(".", ",")} кг` },
    { label: "Бисквит", value: sponge?.name ?? "—" },
    { label: "Начинка", value: filling?.name ?? "—" },
    { label: "Крем", value: cream?.name ?? "—" },
    { label: "Покрытие", value: coating?.name ?? "—" },
    { label: "Декор", value: decors.length ? decors.map((item) => item.name).join(", ") : "Без декора" },
    { label: "Надпись", value: config.inscription.enabled && config.inscription.text.trim() ? `«${config.inscription.text.trim()}»` : "Нет" }, // prettier-ignore
    { label: "Свечи", value: config.candles > 0 ? `${config.candles} шт.` : "Нет" },
    { label: "Топпер", value: topper?.name ?? "Без топпера" },
    { label: "Сроки", value: config.urgency === "express" ? "Срочно, за 24 часа" : "Стандарт, за 48 часов" },
  ];
}
