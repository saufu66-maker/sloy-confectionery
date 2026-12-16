export const STEPS = [
  { id: "size", label: "Размер и ярусы", short: "Размер" },
  { id: "sponge", label: "Бисквит", short: "Бисквит" },
  { id: "filling", label: "Начинка", short: "Начинка" },
  { id: "cream", label: "Крем", short: "Крем" },
  { id: "coating", label: "Покрытие", short: "Покрытие" },
  { id: "decor", label: "Декор", short: "Декор" },
  { id: "inscription", label: "Надпись", short: "Надпись" },
  { id: "extras", label: "Свечи и топпер", short: "Свечи" },
  { id: "finish", label: "Сроки и итог", short: "Итог" },
] as const;

export type StepId = (typeof STEPS)[number]["id"];
