import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  DEFAULT_CONFIG,
  DECOR_LIMIT,
  INSCRIPTION_MAX_LENGTH,
  MAX_CANDLES,
  PRESETS,
  SIZE_BY_ID,
} from "@/lib/menu";
import {
  filterValidDecor,
  getDecorConstraint,
  getMenu,
  isDecorKindValid,
} from "@/lib/pricing";
import type { CakeConfig, Overrides, SavedProject, TierCount } from "@/lib/types";
import { addDays, generateId, toISODate } from "@/lib/utils";

const MAX_TIERS_SAFE = 3;

const HISTORY_LIMIT = 40;
const STORAGE_KEY = "sloy-constructor-v1";

export interface ConstructorState {
  config: CakeConfig;
  past: CakeConfig[];
  future: CakeConfig[];
  saved: SavedProject[];
  hydrated: boolean;
  setHydrated: () => void;
  update: (patch: Partial<CakeConfig>, options?: { history?: boolean }) => void;
  setSize: (size: CakeConfig["size"]) => void;
  setTiers: (tiers: TierCount) => void;
  toggleDecor: (kind: CakeConfig["decor"][number], overrides?: Overrides) => void;
  setInscriptionText: (text: string) => void;
  applyConfig: (config: CakeConfig, options?: { history?: boolean }) => void;
  applyPreset: (presetId: string) => void;
  randomize: (overrides?: Overrides) => void;
  undo: () => void;
  redo: () => void;
  reset: () => void;
  saveProject: (name?: string) => SavedProject;
  deleteProject: (id: string) => void;
  clearSaved: () => void;
}

export function normalizeConfig(config: CakeConfig, overrides: Overrides = {}): CakeConfig {
  const menu = getMenu(overrides);
  const pickAvailable = <T extends { id: string; available: boolean }>(
    items: T[],
    id: string,
  ): string => {
    const found = items.find((item) => item.id === id);
    if (found?.available) return id;
    return (items.find((item) => item.available) ?? items[0]).id;
  };

  const rawTiers = ([1, 2, 3] as TierCount[]).includes(config.tiers) ? config.tiers : 2;
  const size = (["s", "m", "l"] as const).includes(config.size) ? config.size : "m";
  const tiers = Math.min(rawTiers, SIZE_BY_ID[size].maxTiers) as TierCount;
  const text = (config.inscription?.text ?? "").slice(0, INSCRIPTION_MAX_LENGTH);

  return {
    ...config,
    size,
    tiers,
    sponge: pickAvailable(menu.sponges, config.sponge),
    filling: pickAvailable(menu.fillings, config.filling),
    cream: pickAvailable(menu.creams, config.cream),
    coating: pickAvailable(menu.coatings, config.coating),
    topper: pickAvailable(menu.toppers, config.topper),
    decor: filterValidDecor(
      config.decor.filter((kind) => menu.decors.some((item) => item.kind === kind && item.available)),
      tiers,
    ).slice(0, DECOR_LIMIT),
    inscription: {
      enabled: Boolean(config.inscription?.enabled) && text.trim().length > 0,
      text,
    },
    candles: Math.min(MAX_CANDLES, Math.max(0, Math.round(config.candles || 0))),
    urgency: config.urgency === "express" ? "express" : "standard",
  };
}

const clone = (config: CakeConfig): CakeConfig => ({
  ...config,
  decor: [...config.decor],
  inscription: { ...config.inscription },
});

export const useConstructorStore = create<ConstructorState>()(
  persist(
    (set, get) => ({
      config: clone(DEFAULT_CONFIG),
      past: [],
      future: [],
      saved: [],
      hydrated: false,
      setHydrated: () => set({ hydrated: true }),

      update: (patch, options) => {
        const history = options?.history !== false;
        const current = get().config;
        let next: CakeConfig = { ...current, ...patch };
        if (patch.tiers !== undefined) {
          next.tiers = Math.min(patch.tiers, MAX_TIERS_SAFE) as TierCount;
          next.decor = filterValidDecor(next.decor, next.tiers).slice(0, DECOR_LIMIT);
        }
        next = clone(next);
        set({
          config: next,
          past: history ? [...get().past, clone(current)].slice(-HISTORY_LIMIT) : get().past,
          future: history ? [] : get().future,
        });
      },

      setSize: (size) => {
        const current = get().config;
        const maxTiers = SIZE_BY_ID[size].maxTiers;
        const nextTiers = Math.min(current.tiers, maxTiers) as TierCount;
        get().update(
          { size, tiers: nextTiers },
          { history: current.size !== size || current.tiers !== nextTiers },
        );
      },

      setTiers: (tiers) => {
        const current = get().config;
        const maxTiers = SIZE_BY_ID[current.size].maxTiers;
        const allowed = Math.min(tiers, maxTiers, MAX_TIERS_SAFE) as TierCount;
        if (current.tiers === allowed) return;
        get().update({ tiers: allowed });
      },

      toggleDecor: (kind, overrides = {}) => {
        const current = get().config;
        const exists = current.decor.includes(kind);
        if (exists) {
          get().update({ decor: current.decor.filter((item) => item !== kind) });
          return;
        }
        const menu = getMenu(overrides);
        const decor = menu.decors.find((item) => item.kind === kind);
        if (!decor || !decor.available) return;
        if (getDecorConstraint(decor, current.tiers)) return;
        if (!isDecorKindValid(kind, current.tiers)) return;
        if (current.decor.length >= DECOR_LIMIT) return;
        get().update({ decor: [...current.decor, kind] });
      },

      setInscriptionText: (text) => {
        const current = get().config;
        set({
          config: {
            ...current,
            inscription: { ...current.inscription, text: text.slice(0, INSCRIPTION_MAX_LENGTH) },
          },
        });
      },

      applyConfig: (config, options) => {
        const history = options?.history !== false;
        const current = get().config;
        const next = normalizeConfig(clone(config));
        set({
          config: next,
          past: history ? [...get().past, clone(current)].slice(-HISTORY_LIMIT) : get().past,
          future: history ? [] : get().future,
        });
      },

      applyPreset: (presetId) => {
        const preset = PRESETS.find((item) => item.id === presetId);
        if (!preset) return;
        get().applyConfig(preset.config);
      },

      randomize: (overrides = {}) => {
        const menu = getMenu(overrides);
        const available = <T extends { available: boolean }>(items: T[]): T[] =>
          items.filter((item) => item.available).length ? items.filter((item) => item.available) : items;
        const pick = <T,>(items: T[]): T => items[Math.floor(Math.random() * items.length)];

        const tiers = pick<TierCount>([1, 1, 2, 2, 2, 3]);
        const size = pick<CakeConfig["size"]>(["s", "m", "m", "l"]);
        const validDecors = available(menu.decors).filter((item) => !getDecorConstraint(item, tiers));
        const decorCount = Math.min(validDecors.length, pick([0, 1, 2, 2, 3]));
        const shuffled = [...validDecors].sort(() => Math.random() - 0.5);
        const decor = shuffled.slice(0, decorCount).map((item) => item.kind);
        // Ягодный каскад хорошо смотрится с ягодами, но не обязателен
        const topper = pick(available(menu.toppers));
        const candleOptions = [0, 0, 1, 2, 3, 5];
        const next: CakeConfig = {
          size,
          tiers,
          sponge: pick(available(menu.sponges)).id,
          filling: pick(available(menu.fillings)).id,
          cream: pick(available(menu.creams)).id,
          coating: pick(available(menu.coatings)).id,
          decor,
          inscription: {
            enabled: Math.random() > 0.55,
            text: Math.random() > 0.55 ? pick(["С днём рождения!", "С любовью", "Для тебя", "С праздником!"]) : "",
          },
          candles: pick(candleOptions),
          topper: topper.id,
          urgency: Math.random() > 0.85 ? "express" : "standard",
        };
        next.inscription.enabled = next.inscription.enabled && next.inscription.text.length > 0;
        get().update(next);
      },

      undo: () => {
        const { past, config, future } = get();
        if (!past.length) return;
        const previous = past[past.length - 1];
        set({
          config: previous,
          past: past.slice(0, -1),
          future: [clone(config), ...future].slice(0, HISTORY_LIMIT),
        });
      },

      redo: () => {
        const { past, config, future } = get();
        if (!future.length) return;
        const [next, ...rest] = future;
        set({
          config: next,
          past: [...past, clone(config)].slice(-HISTORY_LIMIT),
          future: rest,
        });
      },

      reset: () => {
        const current = get().config;
        set({
          config: clone(DEFAULT_CONFIG),
          past: [...get().past, clone(current)].slice(-HISTORY_LIMIT),
          future: [],
        });
      },

      saveProject: (name) => {
        const config = clone(get().config);
        const project: SavedProject = {
          id: generateId("prj"),
          name: name?.trim() || `Мой торт от ${formatSavedDate()}`,
          savedAt: new Date().toISOString(),
          config,
        };
        set({ saved: [project, ...get().saved].slice(0, 30) });
        return project;
      },

      deleteProject: (id) => {
        set({ saved: get().saved.filter((item) => item.id !== id) });
      },

      clearSaved: () => set({ saved: [] }),
    }),
    {
      name: STORAGE_KEY,
      skipHydration: true,
      partialize: (state) => ({
        config: state.config,
        saved: state.saved,
      }),
      merge: (persisted, current) => {
        const stored = (persisted ?? {}) as Partial<Pick<ConstructorState, "config" | "saved">>;
        return {
          ...current,
          config: stored.config ? normalizeConfig(clone(stored.config)) : current.config,
          saved: Array.isArray(stored.saved)
            ? stored.saved.map((project) => ({
                ...project,
                config: normalizeConfig(clone(project.config)),
              }))
            : [],
        };
      },
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
      },
    },
  ),
);

function formatSavedDate(): string {
  const date = new Date();
  return `${String(date.getDate()).padStart(2, "0")}.${String(date.getMonth() + 1).padStart(2, "0")}`;
}

/** Полезно для отложенного применения пресета и т.п. */
export const PRESET_DATE_HINT = (() => {
  const earliest = addDays(new Date(), 2);
  return toISODate(earliest);
})();
