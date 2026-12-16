"use client";

import { useMemo } from "react";
import { calculatePrice, getMenu } from "@/lib/pricing";
import type { Overrides } from "@/lib/types";
import { normalizeConfig, useConstructorStore } from "./constructor-store";
import { useOrdersStore } from "./orders-store";

const EMPTY: Overrides = {};

/** Безопасная конфигурация с учётом ограничений и настроек панели кондитера. */
export function useSafeConstructor() {
  const raw = useConstructorStore((state) => state.config);
  const constructorHydrated = useConstructorStore((state) => state.hydrated);
  const allOverrides = useOrdersStore((state) => state.overrides);
  const ordersHydrated = useOrdersStore((state) => state.hydrated);

  const overrides = ordersHydrated ? allOverrides : EMPTY;
  const config = useMemo(() => normalizeConfig(raw, overrides), [raw, overrides]);
  const menu = useMemo(() => getMenu(overrides), [overrides]);
  const breakdown = useMemo(() => calculatePrice(config, overrides), [config, overrides]);

  return {
    raw,
    config,
    menu,
    overrides,
    breakdown,
    hydrated: constructorHydrated && ordersHydrated,
  };
}
