function clamp(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)));
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const num = parseInt(full.slice(0, 6), 16);
  if (Number.isNaN(num)) return [200, 180, 160];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function rgbToHex(r: number, g: number, b: number): string {
  return `#${[r, g, b].map((v) => clamp(v).toString(16).padStart(2, "0")).join("")}`;
}

export function mixHex(a: string, b: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  return rgbToHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}

export function lighten(hex: string, amount: number): string {
  return mixHex(hex, "#ffffff", amount);
}

export function darken(hex: string, amount: number): string {
  return mixHex(hex, "#170c0a", amount);
}

/** Мягкий «объёмный» градиент для круглого образца вкуса */
export function swatchGradient(color: string, intensity = 1): string {
  const light = lighten(color, 0.28 * intensity);
  const dark = darken(color, 0.22 * intensity);
  return `radial-gradient(circle at 34% 28%, ${light} 0%, ${color} 56%, ${dark} 100%)`;
}
