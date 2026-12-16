import { create } from "zustand";
import { persist } from "zustand/middleware";
import { calculatePrice, getDeliveryFee, optionKey } from "@/lib/pricing";
import type {
  CakeConfig,
  NewOrderInput,
  Order,
  OrderStatus,
  Overrides,
  OptionCategory,
} from "@/lib/types";
import { addDays, generateOrderNumber, toISODate } from "@/lib/utils";

const STORAGE_KEY = "sloy-orders-v1";

interface OrdersState {
  orders: Order[];
  overrides: Overrides;
  hydrated: boolean;
  setHydrated: () => void;
  addOrder: (input: NewOrderInput) => Order;
  updateStatus: (id: string, status: OrderStatus) => void;
  removeOrder: (id: string) => void;
  setOverride: (category: OptionCategory, id: string, patch: { price?: number; available?: boolean }) => void;
  resetOverride: (category: OptionCategory, id: string) => void;
  resetAllOverrides: () => void;
}

const baseConfig: CakeConfig = {
  size: "m",
  tiers: 1,
  sponge: "vanilla",
  filling: "raspberry-pistachio",
  cream: "cheesecake",
  coating: "velvet-ivory",
  decor: ["berries"],
  inscription: { enabled: false, text: "" },
  candles: 0,
  topper: "none",
  urgency: "standard",
};

interface SeedInput {
  status: OrderStatus;
  createdDaysAgo: number;
  customer: { name: string; phone: string };
  method: "delivery" | "pickup";
  address?: string;
  deliveryInDays: number;
  time: string;
  payment: "online" | "cash";
  comment?: string;
  config: CakeConfig;
}

function buildSeedOrder(seed: SeedInput, index: number): Order {
  const now = new Date();
  const createdAt = new Date(now.getTime() - seed.createdDaysAgo * 24 * 60 * 60 * 1000);
  const breakdown = calculatePrice(seed.config);
  const deliveryFee = getDeliveryFee(breakdown.subtotal, seed.method);
  return {
    id: generateOrderNumber(createdAt).replace(/\d{4}$/, String(1000 + index * 137).slice(0, 4)),
    createdAt: createdAt.toISOString(),
    status: seed.status,
    customer: seed.customer,
    delivery: {
      method: seed.method,
      address: seed.address,
      date: toISODate(addDays(now, seed.deliveryInDays)),
      time: seed.time,
    },
    payment: seed.payment,
    comment: seed.comment,
    config: seed.config,
    lines: breakdown.lines,
    subtotal: breakdown.subtotal,
    deliveryFee,
    total: breakdown.subtotal + deliveryFee,
  };
}

function createSeedOrders(): Order[] {
  const seeds: SeedInput[] = [
    {
      status: "new",
      createdDaysAgo: 0,
      customer: { name: "Екатерина Волкова", phone: "+7 (916) 204-18-32" },
      method: "delivery",
      address: "Москва, Пресненская наб., 12, кв. 148",
      deliveryInDays: 3,
      time: "12:00–14:00",
      payment: "online",
      comment: "Добавьте, пожалуйста, свечи с цифрой 30, если получится.",
      config: {
        ...baseConfig,
        size: "l",
        tiers: 2,
        filling: "raspberry-pistachio",
        cream: "mascarpone",
        coating: "velvet-berry",
        decor: ["cascade", "flowers", "gold"],
        inscription: { enabled: true, text: "С юбилеем, мама!" },
        topper: "arch",
      },
    },
    {
      status: "new",
      createdDaysAgo: 0,
      customer: { name: "Илья Романов", phone: "+7 (925) 771-04-96" },
      method: "pickup",
      deliveryInDays: 2,
      time: "16:00–18:00",
      payment: "cash",
      comment: "Заберу сам, нужен термопакет.",
      config: {
        ...baseConfig,
        size: "m",
        tiers: 1,
        sponge: "chocolate",
        filling: "cherry-chocolate",
        cream: "ganache",
        coating: "chocolate",
        decor: ["shards", "berries"],
        inscription: { enabled: true, text: "С днём рождения!" },
        candles: 5,
      },
    },
    {
      status: "confirmed",
      createdDaysAgo: 1,
      customer: { name: "Мария Лебедева", phone: "+7 (903) 555-21-77" },
      method: "delivery",
      address: "Москва, ул. Большая Никитская, 24/1",
      deliveryInDays: 2,
      time: "10:00–12:00",
      payment: "online",
      config: {
        ...baseConfig,
        size: "l",
        tiers: 3,
        sponge: "pistachio",
        filling: "lemon-mascarpone",
        cream: "mascarpone",
        coating: "velvet-ivory",
        decor: ["flowers", "gold", "cascade"],
        topper: "love",
      },
    },
    {
      status: "baking",
      createdDaysAgo: 2,
      customer: { name: "Алексей Гордеев", phone: "+7 (999) 618-33-05" },
      method: "delivery",
      address: "Москва, Кутузовский пр-т, 36, стр. 2",
      deliveryInDays: 1,
      time: "14:00–16:00",
      payment: "online",
      comment: "Офис на 3 этаже, ресепшен предупреждён.",
      config: {
        ...baseConfig,
        size: "m",
        tiers: 1,
        sponge: "coffee",
        filling: "salted-caramel",
        cream: "ganache",
        coating: "caramel",
        decor: ["shards", "gold"],
        inscription: { enabled: true, text: "Хорошего дня!" },
      },
    },
    {
      status: "delivering",
      createdDaysAgo: 3,
      customer: { name: "Ольга Соколова", phone: "+7 (917) 812-60-41" },
      method: "delivery",
      address: "Москва, ул. Профсоюзная, 41, кв. 87",
      deliveryInDays: 0,
      time: "18:00–20:00",
      payment: "cash",
      config: {
        ...baseConfig,
        size: "m",
        tiers: 1,
        sponge: "vanilla",
        filling: "strawberry-basil",
        cream: "mascarpone",
        coating: "white-choc",
        decor: ["meringue", "berries", "macarons"],
        inscription: { enabled: true, text: "Маше 7 лет" },
        candles: 7,
        topper: "crown",
      },
    },
    {
      status: "done",
      createdDaysAgo: 6,
      customer: { name: "Дмитрий и Мария Соколовы", phone: "+7 (926) 300-41-12" },
      method: "pickup",
      deliveryInDays: -4,
      time: "12:00–14:00",
      payment: "online",
      config: {
        ...baseConfig,
        size: "m",
        tiers: 1,
        sponge: "pistachio",
        filling: "lemon-mascarpone",
        cream: "mascarpone",
        coating: "pistachio",
        decor: ["gold"],
        inscription: { enabled: true, text: "С годовщиной" },
      },
    },
    {
      status: "done",
      createdDaysAgo: 9,
      customer: { name: "Тимур Алиев", phone: "+7 (985) 440-92-08" },
      method: "delivery",
      address: "Москва, Ленинградский пр-т, 39, БЦ",
      deliveryInDays: -7,
      time: "10:00–12:00",
      payment: "online",
      config: {
        ...baseConfig,
        size: "l",
        tiers: 1,
        sponge: "redvelvet",
        filling: "cherry-chocolate",
        cream: "cheesecake",
        coating: "velvet-ivory",
        decor: ["flowers", "shards"],
        inscription: { enabled: true, text: "Для команды" },
      },
    },
    {
      status: "done",
      createdDaysAgo: 12,
      customer: { name: "Анна Крылова", phone: "+7 (903) 127-55-19" },
      method: "delivery",
      address: "Москва, ул. Спиридоновка, 18",
      deliveryInDays: -10,
      time: "16:00–18:00",
      payment: "online",
      config: {
        ...baseConfig,
        size: "l",
        tiers: 3,
        filling: "raspberry-pistachio",
        cream: "mascarpone",
        coating: "velvet-berry",
        decor: ["cascade", "flowers", "gold"],
        topper: "love",
      },
    },
    {
      status: "done",
      createdDaysAgo: 15,
      customer: { name: "Павел Ким", phone: "+7 (909) 880-17-64" },
      method: "pickup",
      deliveryInDays: -14,
      time: "14:00–16:00",
      payment: "cash",
      config: {
        ...baseConfig,
        size: "s",
        tiers: 1,
        sponge: "vanilla",
        filling: "salted-caramel",
        cream: "cheesecake",
        coating: "velvet-ivory",
        decor: ["meringue"],
        inscription: { enabled: true, text: "С днём рождения!" },
        candles: 3,
        topper: "arch",
      },
    },
    {
      status: "cancelled",
      createdDaysAgo: 8,
      customer: { name: "Светлана Орлова", phone: "+7 (962) 310-48-25" },
      method: "delivery",
      address: "Москва, ул. Гарибальди, 6",
      deliveryInDays: -6,
      time: "12:00–14:00",
      payment: "online",
      comment: "Перенесли праздник, клиент попросил отмену.",
      config: {
        ...baseConfig,
        size: "m",
        tiers: 1,
        sponge: "vanilla",
        filling: "mango-passion",
        cream: "berry",
        coating: "white-choc",
        decor: ["berries", "macarons"],
      },
    },
  ];

  return seeds
    .map((seed, index) => buildSeedOrder(seed, index + 1))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export const useOrdersStore = create<OrdersState>()(
  persist(
    (set, get) => ({
      orders: [],
      overrides: {},
      hydrated: false,
      setHydrated: () => set({ hydrated: true }),

      addOrder: (input) => {
        const order: Order = {
          ...input,
          id: generateOrderNumber(),
          createdAt: new Date().toISOString(),
          status: "new",
        };
        set({ orders: [order, ...get().orders] });
        return order;
      },

      updateStatus: (id, status) => {
        set({
          orders: get().orders.map((order) =>
            order.id === id ? { ...order, status } : order,
          ),
        });
      },

      removeOrder: (id) => {
        set({ orders: get().orders.filter((order) => order.id !== id) });
      },

      setOverride: (category, id, patch) => {
        const key = optionKey(category, id);
        const current = get().overrides[key] ?? {};
        const next = { ...current, ...patch };
        set({ overrides: { ...get().overrides, [key]: next } });
      },

      resetOverride: (category, id) => {
        const key = optionKey(category, id);
        const next = { ...get().overrides };
        delete next[key];
        set({ overrides: next });
      },

      resetAllOverrides: () => set({ overrides: {} }),
    }),
    {
      name: STORAGE_KEY,
      skipHydration: true,
      partialize: (state) => ({
        orders: state.orders,
        overrides: state.overrides,
      }),
      merge: (persisted, current) => {
        const stored = (persisted ?? {}) as Partial<Pick<OrdersState, "orders" | "overrides">>;
        return {
          ...current,
          orders: Array.isArray(stored.orders) ? stored.orders : [],
          overrides: stored.overrides && typeof stored.overrides === "object" ? stored.overrides : {},
        };
      },
      onRehydrateStorage: () => (state) => {
        // Если заказов ещё нет (первый визит) — заполняем демо-данными.
        if (state && state.orders.length === 0) {
          state.orders = createSeedOrders();
        }
        state?.setHydrated();
      },
    },
  ),
);

export { createSeedOrders };
