export type SizeId = "s" | "m" | "l";
export type TierCount = 1 | 2 | 3;
export type Urgency = "standard" | "express";

export type DecorKind =
  | "berries"
  | "gold"
  | "flowers"
  | "cascade"
  | "shards"
  | "meringue"
  | "macarons"
  | "bow";

export type OptionCategory =
  | "sponge"
  | "filling"
  | "cream"
  | "coating"
  | "decor"
  | "topper";

export interface MenuOption {
  id: string;
  name: string;
  description: string;
  price: number;
  available: boolean;
}

export interface ColoredOption extends MenuOption {
  color: string;
}

export interface SpongeOption extends ColoredOption {
  short: string;
}

export interface FillingOption extends ColoredOption {
  tags?: string[];
}

export type CreamOption = ColoredOption;

export interface CoatingOption extends ColoredOption {
  roughness: number;
  metalness: number;
  finish: string;
}

export interface DecorOption extends MenuOption {
  kind: DecorKind;
  minTiers?: TierCount;
  maxTiers?: TierCount;
}

export type TopperKind = "none" | "arch" | "birthday" | "love" | "crown";

export interface TopperOption extends MenuOption {
  kind: TopperKind;
}

export interface SizeOption {
  id: SizeId;
  name: string;
  diameter: number;
  portions: string;
  maxTiers: TierCount;
  scale: number;
}

export interface CakeConfig {
  size: SizeId;
  tiers: TierCount;
  sponge: string;
  filling: string;
  cream: string;
  coating: string;
  decor: DecorKind[];
  inscription: { enabled: boolean; text: string };
  candles: number;
  topper: string;
  urgency: Urgency;
}

export interface SavedProject {
  id: string;
  name: string;
  savedAt: string;
  config: CakeConfig;
}

export interface CatalogOverride {
  price?: number;
  available?: boolean;
}

/** Ключ вида `filling:raspberry-pistachio` */
export type Overrides = Record<string, CatalogOverride>;

export interface PriceLine {
  label: string;
  amount: number;
  hint?: string;
}

export interface PriceBreakdown {
  lines: PriceLine[];
  subtotal: number;
  base: number;
  weightKg: number;
  portions: number;
  expressFee: number;
}

export interface Menu {
  sponges: SpongeOption[];
  fillings: FillingOption[];
  creams: CreamOption[];
  coatings: CoatingOption[];
  decors: DecorOption[];
  toppers: TopperOption[];
}

export type OccasionId =
  | "birthday"
  | "wedding"
  | "corporate"
  | "kids"
  | "anniversary";

export interface CatalogCake {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  price: number;
  occasion: OccasionId;
  flavor: string;
  flavorLabel: string;
  size: SizeId;
  badge?: string;
  rating: number;
  reviews: number;
  config: CakeConfig;
  artBg: string;
  artGlow: string;
  artAccent: string;
}

export type OrderStatus =
  | "new"
  | "confirmed"
  | "baking"
  | "delivering"
  | "done"
  | "cancelled";

export type DeliveryMethod = "delivery" | "pickup";
export type PaymentMethod = "online" | "cash";

export interface Order {
  id: string;
  createdAt: string;
  status: OrderStatus;
  customer: { name: string; phone: string };
  delivery: {
    method: DeliveryMethod;
    address?: string;
    date: string;
    time: string;
  };
  payment: PaymentMethod;
  comment?: string;
  config: CakeConfig;
  lines: PriceLine[];
  subtotal: number;
  deliveryFee: number;
  total: number;
}

export interface NewOrderInput {
  customer: { name: string; phone: string };
  delivery: Order["delivery"];
  payment: PaymentMethod;
  comment?: string;
  config: CakeConfig;
  lines: PriceLine[];
  subtotal: number;
  deliveryFee: number;
  total: number;
}
