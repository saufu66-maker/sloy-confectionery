import { calculatePrice } from "./pricing";
import type { CakeConfig, CatalogCake, OccasionId } from "./types";

interface Seed {
  id: string;
  name: string;
  tagline: string;
  description: string;
  occasion: OccasionId;
  flavor: string;
  flavorLabel: string;
  badge?: string;
  rating: number;
  reviews: number;
  artBg: string;
  artGlow: string;
  artAccent: string;
  config: CakeConfig;
}

const SEEDS: Seed[] = [
  {
    id: "raspberry-velvet",
    name: "Малиновый бархат",
    tagline: "Три яруса, ягодный каскад и живые цветы",
    description:
      "Наш самый заказываемый свадебный торт: нежный ванильный бисквит с малиново-фисташковой начинкой, ягодный велюр и каскад из свежих ягод. Каждый ярус собирается вручную утром дня доставки.",
    occasion: "wedding",
    flavor: "berry",
    flavorLabel: "Ягоды",
    badge: "Хит",
    rating: 4.9,
    reviews: 48,
    artBg: "#f1dde1",
    artGlow: "#e7bdc8",
    artAccent: "#a32c4e",
    config: {
      size: "l",
      tiers: 3,
      sponge: "vanilla",
      filling: "raspberry-pistachio",
      cream: "mascarpone",
      coating: "velvet-berry",
      decor: ["cascade", "flowers", "gold"],
      inscription: { enabled: false, text: "" },
      candles: 0,
      topper: "love",
      urgency: "standard",
    },
  },
  {
    id: "chocolate-forest",
    name: "Шоколадный лес",
    tagline: "Тёмный шоколад, вишня и ягодный акцент",
    description:
      "Два яруса шоколадного бисквита с вишнёвым конфи и ганашем 70%. Сверху — шоколадные перья, свежие ягоды и немного золота. Для тех, кто считает, что шоколада много не бывает.",
    occasion: "birthday",
    flavor: "chocolate",
    flavorLabel: "Шоколад",
    badge: "Выбор гостей",
    rating: 4.9,
    reviews: 36,
    artBg: "#ebddd2",
    artGlow: "#d8bca7",
    artAccent: "#5a3628",
    config: {
      size: "m",
      tiers: 2,
      sponge: "chocolate",
      filling: "cherry-chocolate",
      cream: "ganache",
      coating: "chocolate",
      decor: ["shards", "berries", "gold"],
      inscription: { enabled: true, text: "С днём рождения!" },
      candles: 3,
      topper: "none",
      urgency: "standard",
    },
  },
  {
    id: "vanilla-cloud",
    name: "Ванильное облако",
    tagline: "Воздушный торт с меренгами и макаронами",
    description:
      "Нежный ванильный бисквит с клубникой и лёгким базиликовым акцентом. Белый шоколад, хрустящее безе и пастельные макароны — торт, от которого дети приходят в восторг.",
    occasion: "kids",
    flavor: "vanilla",
    flavorLabel: "Ваниль",
    badge: "Для детей",
    rating: 4.8,
    reviews: 29,
    artBg: "#f4e7da",
    artGlow: "#f2d2db",
    artAccent: "#cf8d9e",
    config: {
      size: "m",
      tiers: 1,
      sponge: "vanilla",
      filling: "strawberry-basil",
      cream: "mascarpone",
      coating: "white-choc",
      decor: ["meringue", "berries", "macarons"],
      inscription: { enabled: true, text: "Маше 7 лет" },
      candles: 5,
      topper: "crown",
      urgency: "standard",
    },
  },
  {
    id: "pistachio-lemon",
    name: "Фисташка и лимон",
    tagline: "Сдержанный минимализм с золотым акцентом",
    description:
      "Одноярусный торт в фисташковом велюре с лимонно-маскарпоне и хрустящим пралине. Тонкая золотая линия и лаконичная надпись — для тех, кто любит тихую роскошь.",
    occasion: "anniversary",
    flavor: "pistachio",
    flavorLabel: "Фисташка",
    rating: 4.8,
    reviews: 21,
    artBg: "#e4e5d6",
    artGlow: "#cbceb0",
    artAccent: "#7c815e",
    config: {
      size: "m",
      tiers: 1,
      sponge: "pistachio",
      filling: "lemon-mascarpone",
      cream: "mascarpone",
      coating: "pistachio",
      decor: ["gold"],
      inscription: { enabled: true, text: "С годовщиной" },
      candles: 0,
      topper: "none",
      urgency: "standard",
    },
  },
  {
    id: "berry-glaze",
    name: "Ягодный глянец",
    tagline: "Зеркальная глазурь, два яруса и золото",
    description:
      "Эффектный торт с глянцевой ягодной глазурью, сливочным муссом и свежими ягодами. Готовим на два яруса, украшаем золотыми хлопьями и топпером Love.",
    occasion: "wedding",
    flavor: "berry",
    flavorLabel: "Ягоды",
    badge: "Новинка",
    rating: 5,
    reviews: 17,
    artBg: "#f2dfe3",
    artGlow: "#e6c2cd",
    artAccent: "#8f2744",
    config: {
      size: "m",
      tiers: 2,
      sponge: "vanilla",
      filling: "raspberry-pistachio",
      cream: "berry",
      coating: "mirror-berry",
      decor: ["berries", "gold"],
      inscription: { enabled: false, text: "" },
      candles: 0,
      topper: "love",
      urgency: "standard",
    },
  },
  {
    id: "red-velvet",
    name: "Красный бархат",
    tagline: "Классика с цветами и шоколадными перьями",
    description:
      "Большой красный бархат с вишнёвой начинкой и крем-чизом. Кремовый айвори, съедобные цветы и шоколадные перья — торт, который одинаково любят и на корпоративах, и на семейных праздниках.",
    occasion: "corporate",
    flavor: "redvelvet",
    flavorLabel: "Красный бархат",
    rating: 4.9,
    reviews: 26,
    artBg: "#f0e1d8",
    artGlow: "#e2beb0",
    artAccent: "#9b2d35",
    config: {
      size: "l",
      tiers: 1,
      sponge: "redvelvet",
      filling: "cherry-chocolate",
      cream: "cheesecake",
      coating: "velvet-ivory",
      decor: ["flowers", "shards"],
      inscription: { enabled: true, text: "Для команды" },
      candles: 0,
      topper: "none",
      urgency: "standard",
    },
  },
  {
    id: "caramel-minimal",
    name: "Карамельный минимал",
    tagline: "Солёная карамель, безе и золотая арка",
    description:
      "Тёплый карамельный крем, начинка из солёной карамели с фундуком и облако безе. Строгая золотая арка делает торт похожим на маленький архитектурный объект.",
    occasion: "birthday",
    flavor: "caramel",
    flavorLabel: "Карамель",
    rating: 4.7,
    reviews: 19,
    artBg: "#f2e5d5",
    artGlow: "#e7c9a5",
    artAccent: "#b97f4e",
    config: {
      size: "m",
      tiers: 1,
      sponge: "vanilla",
      filling: "salted-caramel",
      cream: "cheesecake",
      coating: "caramel",
      decor: ["gold", "meringue"],
      inscription: { enabled: true, text: "С днём рождения!" },
      candles: 3,
      topper: "arch",
      urgency: "standard",
    },
  },
  {
    id: "coffee-break",
    name: "Кофейный брейк",
    tagline: "Для команд, которым есть что отметить",
    description:
      "Кофейный бисквит, солёная карамель и шоколадный ганаш. Сдержанный и очень взрослый вкус — идеально, чтобы собрать коллег за одним столом.",
    occasion: "corporate",
    flavor: "coffee",
    flavorLabel: "Кофе",
    rating: 4.8,
    reviews: 23,
    artBg: "#e7dbd1",
    artGlow: "#cbb3a2",
    artAccent: "#6e4b36",
    config: {
      size: "m",
      tiers: 1,
      sponge: "coffee",
      filling: "salted-caramel",
      cream: "ganache",
      coating: "chocolate",
      decor: ["shards", "gold"],
      inscription: { enabled: true, text: "Хорошего дня!" },
      candles: 0,
      topper: "none",
      urgency: "standard",
    },
  },
];

export const CATALOG_CAKES: CatalogCake[] = SEEDS.map((seed) => ({
  ...seed,
  slug: seed.id,
  size: seed.config.size,
  price: calculatePrice(seed.config).subtotal,
}));

export const CATALOG_OCCASIONS: { id: OccasionId | "all"; label: string }[] = [
  { id: "all", label: "Все поводы" },
  { id: "birthday", label: "День рождения" },
  { id: "wedding", label: "Свадьба" },
  { id: "kids", label: "Детям" },
  { id: "corporate", label: "Корпоратив" },
  { id: "anniversary", label: "Годовщина" },
];

export const CATALOG_FLAVORS: { id: string; label: string }[] = [
  { id: "all", label: "Любой вкус" },
  { id: "vanilla", label: "Ваниль" },
  { id: "chocolate", label: "Шоколад" },
  { id: "berry", label: "Ягоды" },
  { id: "pistachio", label: "Фисташка" },
  { id: "caramel", label: "Карамель" },
  { id: "coffee", label: "Кофе" },
  { id: "redvelvet", label: "Красный бархат" },
];

export const CATALOG_SIZES: { id: "all" | "s" | "m" | "l"; label: string }[] = [
  { id: "all", label: "Любой размер" },
  { id: "s", label: "Мини · 16 см" },
  { id: "m", label: "Классика · 20 см" },
  { id: "l", label: "Гранд · 24 см" },
];

export const CATALOG_PRICES: { id: string; label: string; min: number; max: number }[] = [
  { id: "all", label: "Любая цена", min: 0, max: Infinity },
  { id: "low", label: "до 6 000 ₽", min: 0, max: 6000 },
  { id: "mid", label: "6 000–9 000 ₽", min: 6000, max: 9000 },
  { id: "high", label: "от 9 000 ₽", min: 9000, max: Infinity },
];

export const OCCASION_LABELS: Record<OccasionId, string> = {
  birthday: "День рождения",
  wedding: "Свадьба",
  corporate: "Корпоратив",
  kids: "Детям",
  anniversary: "Годовщина",
};
