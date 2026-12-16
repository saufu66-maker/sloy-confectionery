import type {
  CakeConfig,
  CoatingOption,
  CreamOption,
  DecorOption,
  FillingOption,
  SizeId,
  SizeOption,
  SpongeOption,
  TierCount,
  TopperOption,
} from "./types";

export const DECOR_LIMIT = 3;
export const INSCRIPTION_PRICE = 450;
export const INSCRIPTION_MAX_LENGTH = 24;
export const CANDLE_PRICE = 60;
export const MAX_CANDLES = 8;
export const EXPRESS_RATE = 0.25;
export const EXPRESS_MIN = 900;
export const DELIVERY_FEE = 490;
export const FREE_DELIVERY_FROM = 5000;

export const SIZE_BASE: Record<SizeId, number> = { s: 2700, m: 3200, l: 4200 };
export const EXTRA_TIER: Record<SizeId, number> = { s: 1500, m: 1850, l: 2400 };
export const WEIGHTS: Record<SizeId, [number, number, number]> = {
  s: [1.4, 2.5, 3.6],
  m: [1.9, 3.3, 4.8],
  l: [2.6, 4.4, 6.2],
};

export const SIZES: SizeOption[] = [
  { id: "s", name: "Мини", diameter: 16, portions: "6–9 гостей", maxTiers: 2, scale: 0.86 },
  { id: "m", name: "Классика", diameter: 20, portions: "10–14 гостей", maxTiers: 3, scale: 1 },
  { id: "l", name: "Гранд", diameter: 24, portions: "15–20 гостей", maxTiers: 3, scale: 1.12 },
];

export const SIZE_BY_ID: Record<SizeId, SizeOption> = {
  s: SIZES[0],
  m: SIZES[1],
  l: SIZES[2],
};

export const SPONGES: SpongeOption[] = [
  {
    id: "vanilla",
    name: "Ванильный",
    short: "Ваниль",
    description: "Классический бисквит на сливочном масле и натуральной ванили.",
    price: 0,
    available: true,
    color: "#E7C88F",
  },
  {
    id: "chocolate",
    name: "Шоколадный",
    short: "Шоколад",
    description: "Тёмный какао-бисквит с влажной серединкой.",
    price: 190,
    available: true,
    color: "#5B3627",
  },
  {
    id: "redvelvet",
    name: "Красный бархат",
    short: "Красный бархат",
    description: "Бархатистый бисквит с какао и соком свёклы.",
    price: 240,
    available: true,
    color: "#9B2D35",
  },
  {
    id: "pistachio",
    name: "Фисташковый",
    short: "Фисташка",
    description: "Обжаренная фисташковая паста и миндальная мука.",
    price: 320,
    available: true,
    color: "#C5BE93",
  },
  {
    id: "lemon",
    name: "Лимонный",
    short: "Лимон",
    description: "Цедра сицилийского лимона и лёгкая цитрусовая кислинка.",
    price: 200,
    available: true,
    color: "#EBD27F",
  },
  {
    id: "coffee",
    name: "Кофейный",
    short: "Кофе",
    description: "Эспрессо и карамелизированный тростниковый сахар.",
    price: 200,
    available: true,
    color: "#8A6147",
  },
];

export const FILLINGS: FillingOption[] = [
  {
    id: "raspberry-pistachio",
    name: "Малина–фисташка",
    description: "Малиновое конфи с фисташковым пралине.",
    price: 490,
    available: true,
    color: "#B42A4C",
    tags: ["Хит"],
  },
  {
    id: "cherry-chocolate",
    name: "Вишня–шоколад",
    description: "Вишня в собственном соку и тёмный ганаш 70%.",
    price: 450,
    available: true,
    color: "#6C1E2E",
  },
  {
    id: "lemon-mascarpone",
    name: "Лимон–маскарпоне",
    description: "Лимонный курд и воздушный крем из маскарпоне.",
    price: 410,
    available: true,
    color: "#E5C457",
  },
  {
    id: "salted-caramel",
    name: "Солёная карамель",
    description: "Карамель с цветочной солью и хрустящий фундук.",
    price: 440,
    available: true,
    color: "#C4894D",
    tags: ["Хит"],
  },
  {
    id: "strawberry-basil",
    name: "Клубника–базилик",
    description: "Свежая клубника с тонким базиликовым акцентом.",
    price: 430,
    available: true,
    color: "#D8546B",
  },
  {
    id: "mango-passion",
    name: "Манго–маракуйя",
    description: "Тропическое конфи с яркой освежающей кислинкой.",
    price: 460,
    available: true,
    color: "#E7973C",
  },
  {
    id: "pear-thyme",
    name: "Груша–тимьян",
    description: "Сезонная начинка: конфи из груши и веточка тимьяна.",
    price: 440,
    available: false,
    color: "#B5AE66",
    tags: ["Сезон"],
  },
];

export const CREAMS: CreamOption[] = [
  {
    id: "cheesecake",
    name: "Крем-чиз",
    description: "Лёгкий сливочно-творожный крем на сливках.",
    price: 0,
    available: true,
    color: "#F2E5D2",
  },
  {
    id: "mascarpone",
    name: "Маскарпоне",
    description: "Воздушный крем с ванилью и сыром маскарпоне.",
    price: 220,
    available: true,
    color: "#F8F0E3",
  },
  {
    id: "ganache",
    name: "Шоколадный ганаш",
    description: "Гладкий ганаш на тёмном бельгийском шоколаде.",
    price: 240,
    available: true,
    color: "#5C392C",
  },
  {
    id: "berry",
    name: "Ягодный мусс",
    description: "Мусс на малиновом пюре с натуральным йогуртом.",
    price: 260,
    available: true,
    color: "#D78A9C",
  },
  {
    id: "custard",
    name: "Заварной крем",
    description: "Классический крем патисьер на ванильных бобах.",
    price: 180,
    available: true,
    color: "#F0DBA9",
  },
];

export const COATINGS: CoatingOption[] = [
  {
    id: "velvet-ivory",
    name: "Крем-чиз, айвори",
    description: "Бархатистая поверхность тёплого молочного оттенка.",
    price: 0,
    available: true,
    color: "#F0E2CD",
    roughness: 0.92,
    metalness: 0,
    finish: "Бархат",
  },
  {
    id: "velvet-berry",
    name: "Велюр, ягодный",
    description: "Пыльно-малиновый велюр с мягкой бархатной текстурой.",
    price: 490,
    available: true,
    color: "#B24D66",
    roughness: 0.94,
    metalness: 0,
    finish: "Бархат",
  },
  {
    id: "mirror-berry",
    name: "Зеркальная глазурь",
    description: "Глянцевая ягодная глазурь с эффектом стекла.",
    price: 640,
    available: true,
    color: "#A02E4E",
    roughness: 0.14,
    metalness: 0.06,
    finish: "Глянец",
  },
  {
    id: "chocolate",
    name: "Шоколадный ганаш",
    description: "Тёмный шоколад 64% с сатиновым блеском.",
    price: 420,
    available: true,
    color: "#593627",
    roughness: 0.36,
    metalness: 0,
    finish: "Ганаш",
  },
  {
    id: "pistachio",
    name: "Фисташковый велюр",
    description: "Пастельный зелёный велюр с тонкой ореховой ноткой.",
    price: 540,
    available: true,
    color: "#B7BA90",
    roughness: 0.92,
    metalness: 0,
    finish: "Бархат",
  },
  {
    id: "white-choc",
    name: "Белый шоколад",
    description: "Кремовый белый шоколад с лёгким ванильным ароматом.",
    price: 390,
    available: true,
    color: "#F3E8D7",
    roughness: 0.32,
    metalness: 0,
    finish: "Глянец",
  },
  {
    id: "caramel",
    name: "Карамельный крем",
    description: "Тёплый бежево-карамельный оттенок с ноткой соли.",
    price: 360,
    available: true,
    color: "#D5A576",
    roughness: 0.82,
    metalness: 0,
    finish: "Бархат",
  },
];

export const DECORS: DecorOption[] = [
  {
    id: "berries",
    kind: "berries",
    name: "Свежие ягоды",
    description: "Малина, ежевика и голубика на каждом ярусе.",
    price: 690,
    available: true,
  },
  {
    id: "cascade",
    kind: "cascade",
    name: "Ягодный каскад",
    description: "Ягоды, спускающиеся с верхнего яруса на нижний.",
    price: 890,
    available: true,
    minTiers: 2,
  },
  {
    id: "gold",
    kind: "gold",
    name: "Золотые акценты",
    description: "Хлопья съедобного золота 24К.",
    price: 590,
    available: true,
  },
  {
    id: "flowers",
    kind: "flowers",
    name: "Съедобные цветы",
    description: "Живые цветы и сахарные лепестки.",
    price: 890,
    available: true,
  },
  {
    id: "shards",
    kind: "shards",
    name: "Шоколадные перья",
    description: "Тонкие завитки тёмного и белого шоколада.",
    price: 520,
    available: true,
  },
  {
    id: "meringue",
    kind: "meringue",
    name: "Хрустящее безе",
    description: "Воздушные меренги с ванилью и ягодной пудрой.",
    price: 490,
    available: true,
  },
  {
    id: "macarons",
    kind: "macarons",
    name: "Макарон-ассорти",
    description: "Миндальные макароны в пастельных тонах.",
    price: 640,
    available: true,
  },
  {
    id: "bow",
    kind: "bow",
    name: "Шоколадный бант",
    description: "Крупный шоколадный акцент ручной работы.",
    price: 590,
    available: true,
    maxTiers: 1,
  },
];

export const TOPPERS: TopperOption[] = [
  {
    id: "none",
    kind: "none",
    name: "Без топпера",
    description: "Чистая композиция — только торт и декор.",
    price: 0,
    available: true,
  },
  {
    id: "arch",
    kind: "arch",
    name: "Золотая арка",
    description: "Лаконичная арка из пищевого золота.",
    price: 390,
    available: true,
  },
  {
    id: "birthday",
    kind: "birthday",
    name: "«С днём рождения»",
    description: "Объёмная надпись на золотом держателе.",
    price: 490,
    available: true,
  },
  {
    id: "love",
    kind: "love",
    name: "Love",
    description: "Топпер для свадьбы и годовщины.",
    price: 450,
    available: true,
  },
  {
    id: "crown",
    kind: "crown",
    name: "Корона",
    description: "Мини-корона для главного героя праздника.",
    price: 550,
    available: true,
  },
];

export const DEFAULT_CONFIG: CakeConfig = {
  size: "m",
  tiers: 2,
  sponge: "vanilla",
  filling: "raspberry-pistachio",
  cream: "cheesecake",
  coating: "velvet-ivory",
  decor: ["cascade", "gold"],
  inscription: { enabled: false, text: "" },
  candles: 2,
  topper: "none",
  urgency: "standard",
};

export interface Preset {
  id: string;
  name: string;
  description: string;
  accent: string;
  config: CakeConfig;
}

export const PRESETS: Preset[] = [
  {
    id: "kids",
    name: "Детский",
    description: "Сладкий, яркий и без лишних деталей",
    accent: "#E7A7B8",
    config: {
      size: "m",
      tiers: 2,
      sponge: "vanilla",
      filling: "strawberry-basil",
      cream: "mascarpone",
      coating: "velvet-berry",
      decor: ["berries", "meringue", "macarons"],
      inscription: { enabled: true, text: "С днём рождения!" },
      candles: 5,
      topper: "crown",
      urgency: "standard",
    },
  },
  {
    id: "wedding",
    name: "Свадебный",
    description: "Три яруса, живые цветы и золото",
    accent: "#D5B06A",
    config: {
      size: "l",
      tiers: 3,
      sponge: "pistachio",
      filling: "lemon-mascarpone",
      cream: "mascarpone",
      coating: "velvet-ivory",
      decor: ["flowers", "gold", "cascade"],
      inscription: { enabled: false, text: "" },
      candles: 0,
      topper: "arch",
      urgency: "standard",
    },
  },
  {
    id: "minimal",
    name: "Минимализм",
    description: "Один ярус, чистые линии и золотой акцент",
    accent: "#EADBC8",
    config: {
      size: "m",
      tiers: 1,
      sponge: "vanilla",
      filling: "salted-caramel",
      cream: "cheesecake",
      coating: "velvet-ivory",
      decor: ["gold"],
      inscription: { enabled: true, text: "С любовью" },
      candles: 0,
      topper: "none",
      urgency: "standard",
    },
  },
  {
    id: "chocolate",
    name: "Шоколадный",
    description: "Глубокий вкус какао и вишни",
    accent: "#6B4131",
    config: {
      size: "m",
      tiers: 2,
      sponge: "chocolate",
      filling: "cherry-chocolate",
      cream: "ganache",
      coating: "chocolate",
      decor: ["shards", "gold"],
      inscription: { enabled: true, text: "С днём рождения!" },
      candles: 2,
      topper: "birthday",
      urgency: "standard",
    },
  },
];

export const HERO_CONFIG: CakeConfig = {
  size: "m",
  tiers: 2,
  sponge: "vanilla",
  filling: "raspberry-pistachio",
  cream: "cheesecake",
  coating: "velvet-ivory",
  decor: ["cascade", "flowers", "gold"],
  inscription: { enabled: false, text: "" },
  candles: 0,
  topper: "arch",
  urgency: "standard",
};

export const MAX_TIERS: TierCount[] = [1, 2, 3];
