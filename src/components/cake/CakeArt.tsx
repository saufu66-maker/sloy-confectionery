"use client";

import { useId } from "react";
import { darken, lighten } from "@/lib/colors";
import { getMenu } from "@/lib/pricing";
import type { CakeConfig, DecorKind } from "@/lib/types";
import { cn } from "@/lib/utils";

/* ---------------------------------- Цвет ---------------------------------- */

/* ------------------------------ Геометрия слоёв ----------------------------- */

interface TierLayout {
  r: number;
  h: number;
  baseY: number;
  topY: number;
  ry: number;
}

const CX = 210;
const BASE_Y = 362;

function tierDims(tiers: number): { r: number; h: number }[] {
  if (tiers === 3) {
    return [
      { r: 116, h: 78 },
      { r: 82, h: 64 },
      { r: 52, h: 54 },
    ];
  }
  if (tiers === 2) {
    return [
      { r: 110, h: 86 },
      { r: 74, h: 66 },
    ];
  }
  return [{ r: 112, h: 100 }];
}

function layoutTiers(tiers: number): TierLayout[] {
  const dims = tierDims(tiers);
  const result: TierLayout[] = [];
  let baseY = BASE_Y;
  dims.forEach((dim, index) => {
    const topY = baseY - dim.h;
    result.push({ r: dim.r, h: dim.h, baseY, topY, ry: dim.r * 0.19 });
    baseY = topY - (index < dims.length - 1 ? 1 : 0);
  });
  return result;
}

function ellipsePoint(cx: number, cy: number, rx: number, ry: number, deg: number) {
  const rad = (deg * Math.PI) / 180;
  // Округляем, чтобы разметка сервера и браузера совпадала бит-в-бит:
  // точность Math.sin/cos немного отличается между движками.
  const round = (value: number) => Math.round(value * 1000) / 1000;
  return { x: round(cx + rx * Math.cos(rad)), y: round(cy + ry * Math.sin(rad)) };
}

/* --------------------------------- Декор ---------------------------------- */

function Berry({
  x,
  y,
  type,
  scale = 1,
  uid,
}: {
  x: number;
  y: number;
  type: 0 | 1 | 2;
  scale?: number;
  uid: string;
}) {
  if (type === 0) {
    // малина — гроздь мелких ягод
    const dots = [
      [-3, -3],
      [3, -3],
      [0, 0],
      [-3, 3],
      [3, 3],
      [0, -6],
      [0, 6],
    ];
    return (
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        {dots.map(([dx, dy], i) => (
          <circle
            key={i}
            cx={dx}
            cy={dy}
            r={3.4}
            fill={i % 2 === 0 ? "#b42a4c" : "#c93a5c"}
            stroke="#8f1f3b"
            strokeWidth={0.4}
          />
        ))}
      </g>
    );
  }
  if (type === 1) {
    // ежевика
    const dots = [
      [-2.5, -2.5],
      [2.5, -2.5],
      [0, 0],
      [-2.5, 2.5],
      [2.5, 2.5],
    ];
    return (
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        {dots.map(([dx, dy], i) => (
          <circle key={i} cx={dx} cy={dy} r={3.4} fill={i % 2 ? "#2f1a2d" : "#452342"} />
        ))}
        <circle cx={-1} cy={-1} r={1.1} fill="#7a5371" opacity={0.75} />
      </g>
    );
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <circle r={6} fill={`url(#blueberry-${uid})`} />
      <path d="M -2.2 -2.4 L 0 -4.2 L 2.2 -2.4 L 0 -1.6 Z" fill="#2c3757" />
      <circle cx={-2.4} cy={-2} r={1.2} fill="#9fb0dd" opacity={0.6} />
    </g>
  );
}

function Flower({ x, y, scale = 1, tone = 0 }: { x: number; y: number; scale?: number; tone?: number }) {
  const palette = ["#fbf4ea", "#f5dbe1", "#f3e2cd"];
  const petal = palette[tone % palette.length];
  const petals = [0, 60, 120, 180, 240, 300];
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {petals.map((angle) => (
        <ellipse
          key={angle}
          cx={0}
          cy={-8}
          rx={5.2}
          ry={8}
          fill={petal}
          stroke={darken(petal, 0.1)}
          strokeWidth={0.4}
          transform={`rotate(${angle})`}
        />
      ))}
      <circle r={4} fill="#d5b06a" />
      <circle r={2} fill="#b58b45" />
    </g>
  );
}

function GoldFlake({ x, y, size = 6, angle = 0, uid }: { x: number; y: number; size?: number; angle?: number; uid: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path
        d={`M ${-size} 0 L ${-size * 0.2} ${-size * 0.55} L ${size} ${-size * 0.15} L ${size * 0.35} ${size * 0.5} L ${-size * 0.55} ${size * 0.35} Z`}
        fill={`url(#goldflake-${uid})`}
        stroke="#b58b45"
        strokeWidth={0.3}
      />
    </g>
  );
}

function Macaron({ x, y, color, scale = 1 }: { x: number; y: number; color: string; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={5} rx={9.5} ry={4} fill={darken(color, 0.18)} />
      <ellipse cx={0} cy={4} rx={9.5} ry={4} fill={color} />
      <rect x={-8.6} y={-0.6} width={17.2} height={3.4} rx={1.7} fill="#fbf1df" />
      <ellipse cx={0} cy={-1} rx={9.5} ry={4.6} fill={lighten(color, 0.12)} />
      <ellipse cx={-3} cy={-2.6} rx={4.6} ry={1.7} fill="#ffffff" opacity={0.35} />
    </g>
  );
}

function Meringue({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        d="M -8 4 C -10 -2 -5 -6 -3 -10 C -2 -13 0 -17 3 -13 C 7 -9 10 -4 8 4 C 5 8 -5 8 -8 4 Z"
        fill="#fbf1df"
        stroke="#e6d2b6"
        strokeWidth={0.7}
      />
      <path d="M -4 2 C -5 -2 -2 -6 0 -11" fill="none" stroke="#ffffff" strokeWidth={1.6} strokeLinecap="round" opacity={0.6} />
      <circle cx={3} cy={-8} r={0.9} fill="#c0506b" opacity={0.7} />
      <circle cx={5} cy={-4} r={0.7} fill="#c0506b" opacity={0.6} />
    </g>
  );
}

function Shard({ x, y, angle = 0, tone = 0, scale = 1 }: { x: number; y: number; angle?: number; tone?: number; scale?: number }) {
  const fill = tone === 0 ? "#4a2a1e" : "#f3e5cf";
  const stroke = tone === 0 ? "#2e1810" : "#d9c3a3";
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
      <path d="M -6 0 C -8 -12 -4 -24 6 -32 C 8 -20 6 -8 3 0 Z" fill={fill} stroke={stroke} strokeWidth={0.6} />
      <path d="M -2 -3 C -3 -12 -1 -21 4 -28" fill="none" stroke={tone === 0 ? "#7a4a36" : "#ffffff"} strokeWidth={1.1} strokeLinecap="round" opacity={0.55} />
    </g>
  );
}

function Bow({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M 0 0 C -14 -20 -36 -18 -38 -4 C -40 8 -20 12 0 2 Z" fill="#4a2a1e" stroke="#2e1810" strokeWidth={0.8} />
      <path d="M 0 0 C 14 -20 36 -18 38 -4 C 40 8 20 12 0 2 Z" fill="#573122" stroke="#2e1810" strokeWidth={0.8} />
      <path d="M -4 4 C -12 16 -20 24 -28 30 L -16 32 C -10 24 -6 14 -2 6 Z" fill="#4a2a1e" />
      <path d="M 4 4 C 12 16 20 24 28 30 L 16 32 C 10 24 6 14 2 6 Z" fill="#573122" />
      <ellipse cx={0} cy={1} rx={7} ry={8} fill="#6a3c2a" stroke="#2e1810" strokeWidth={0.8} />
      <path d="M -30 -10 C -24 -15 -14 -14 -6 -6" fill="none" stroke="#8a5a41" strokeWidth={1.4} strokeLinecap="round" opacity={0.6} />
      <path d="M 30 -10 C 24 -15 14 -14 6 -6" fill="none" stroke="#9a6a50" strokeWidth={1.4} strokeLinecap="round" opacity={0.5} />
    </g>
  );
}

/* ---------------------------------- Торт ---------------------------------- */

export interface CakeArtProps {
  config: CakeConfig;
  className?: string;
  /** Показывать подставку и тень */
  stand?: boolean;
  title?: string;
}

export function CakeArt({ config, className, stand = true, title }: CakeArtProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const menu = getMenu();
  const coating = menu.coatings.find((c) => c.id === config.coating) ?? menu.coatings[0];
  const cream = menu.creams.find((c) => c.id === config.cream) ?? menu.creams[0];
  const tiers = layoutTiers(config.tiers);
  const topTier = tiers[tiers.length - 1];

  const coat = coating.color;
  const coatSide = darken(coat, 0.14);
  const coatDeep = darken(coat, 0.26);
  const coatTop = lighten(coat, 0.1);
  const isGlossy = coating.roughness < 0.5;
  const creamColor = cream.color;

  const decor = new Set<DecorKind>(config.decor);
  const macaronColors = ["#e9b7c4", "#dcc7a3", "#b8c3a1", "#f1dccb", "#d9a6b5"];

  const candleCount = Math.max(0, Math.min(8, config.candles));
  const candleRowY = topTier.topY - topTier.ry * 0.42;

  const renderDecor = (tier: TierLayout, index: number) => {
    const elements: React.ReactNode[] = [];
    const isTop = index === tiers.length - 1;
    const angleBase = isTop ? 55 : 38;
    const spread = index === 0 ? 18 : 22;

    if (decor.has("berries")) {
      const count = tiers.length === 3 ? 3 : 4;
      for (let i = 0; i < count; i++) {
        const deg = angleBase + i * spread + index * 12;
        const p = ellipsePoint(CX, tier.topY, tier.r - 10, tier.ry * 0.86, deg);
        elements.push(
          <Berry key={`berry-${i}`} x={p.x} y={p.y + 2} type={((i + index) % 3) as 0 | 1 | 2} scale={tiers.length === 3 ? 0.88 : 1} uid={uid} />
        );
      }
    }

    if (decor.has("cascade")) {
      // каскад рисуем только поверх нижних ярусов, чтобы не дублировать
      if (index < tiers.length - 1 || tiers.length === 1) {
        const count = tiers.length === 1 ? 4 : 5;
        for (let i = 0; i < count; i++) {
          const deg = 68 + i * 7;
          const p = ellipsePoint(CX, tier.topY + 16, tier.r - 8, tier.ry, deg);
          elements.push(
            <Berry key={`casc-${i}`} x={p.x - i * 1.6} y={p.y + i * 7} type={(i % 3) as 0 | 1 | 2} scale={1 - i * 0.04} uid={uid} />,
          );
        }
      }
    }

    if (decor.has("flowers")) {
      if (index === Math.floor(tiers.length / 2) || (tiers.length === 1 && index === 0)) {
        const positions: [number, number, number][] = [
          [-tier.r * 0.56, -tier.ry * 0.5, 1.15],
          [-tier.r * 0.36, tier.ry * 0.36, 0.95],
          [tier.r * 0.18, -tier.ry * 0.62, 0.85],
        ];
        positions.forEach(([dx, dy, scale], i) => {
          elements.push(<Flower key={`flower-${i}`} x={CX + dx} y={tier.topY + dy} scale={scale} tone={i + index} />);
        });
      }
    }

    if (decor.has("gold")) {
      const flakes: [number, number, number, number][] = [
        [-0.62, 0.34, 5, 20],
        [-0.3, 0.52, 4, -15],
        [0.12, 0.58, 5.5, 35],
        [0.48, 0.42, 4.5, -30],
        [0.68, 0.16, 4, 10],
        [-0.74, 0.02, 3.6, -5],
        [0.34, -0.2, 3.4, 25],
      ];
      flakes.forEach(([fx, fy, size, angle], i) => {
        if (index === 0 || i % 2 === 0) {
          elements.push(
            <GoldFlake
              key={`gold-${i}`}
              x={CX + fx * tier.r}
              y={tier.topY + fy * tier.ry + tier.h * (index === 0 ? 0.22 : 0.3)}
              size={size}
              angle={angle + index * 14}
              uid={uid}
            />,
          );
        }
      });
    }

    if (decor.has("shards") && isTop) {
      const positions: [number, number, number, number, number][] = [
        [-tier.r * 0.52, -tier.ry * 0.3, -24, 0, 1.05],
        [-tier.r * 0.28, -tier.ry * 0.55, -10, 1, 1.25],
        [0.02, -tier.ry * 0.66, 2, 0, 1.35],
        [tier.r * 0.3, -tier.ry * 0.55, 14, 1, 1.15],
        [tier.r * 0.52, -tier.ry * 0.3, 26, 0, 0.95],
        [tier.r * 0.1, -tier.ry * 0.4, 22, 0, 0.85],
      ];
      positions.forEach(([dx, dy, angle, tone, scale], i) => {
        elements.push(
          <Shard key={`shard-${i}`} x={CX + dx} y={tier.topY + dy} angle={angle} tone={tone} scale={scale} />,
        );
      });
    }

    if (decor.has("meringue")) {
      const count = isTop ? 4 : 3;
      for (let i = 0; i < count; i++) {
        const deg = (isTop ? 40 : 46) + i * (isTop ? 26 : 30) + index * 10;
        const p = ellipsePoint(CX, tier.topY - 2, tier.r - 14, tier.ry * 0.8, deg);
        elements.push(<Meringue key={`mer-${i}`} x={p.x} y={p.y} scale={isTop ? 1 : 0.85} />);
      }
    }

    if (decor.has("macarons") && (isTop || tiers.length === 1)) {
      const positions: [number, number, number][] = [
        [-tier.r * 0.5, 2, 0],
        [-tier.r * 0.22, 8, 1],
        [tier.r * 0.16, 6, 2],
        [tier.r * 0.48, 0, 3],
        [tier.r * 0.66, -6, 4],
      ];
      positions.forEach(([dx, dy, colorIndex], i) => {
        elements.push(
          <Macaron
            key={`mac-${i}`}
            x={CX + dx}
            y={tier.topY + dy + tier.ry * 0.36}
            color={macaronColors[colorIndex % macaronColors.length]}
            scale={0.9}
          />,
        );
      });
    }

    return elements;
  };

  const inscription = config.inscription.enabled ? config.inscription.text.trim() : "";
  const bottom = tiers[0];
  const plaqueWidth = Math.min(bottom.r * 1.62, Math.max(118, inscription.length * 11 + 40));
  const plaqueY = bottom.topY + bottom.h * 0.5;
  const plaqueFont = inscription.length > 15 ? 13.5 : inscription.length > 10 ? 15.5 : 18.5;

  return (
    <svg
      viewBox="0 0 420 440"
      role="img"
      aria-label={title ?? "Иллюстрация торта"}
      className={cn("h-auto w-full select-none", className)}
    >
      <defs>
        <linearGradient id={`side-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={coatSide} />
          <stop offset="0.16" stopColor={coatSide} />
          <stop offset="0.36" stopColor={lighten(coat, 0.06)} />
          <stop offset="0.58" stopColor={coat} />
          <stop offset="0.86" stopColor={coatSide} />
          <stop offset="1" stopColor={coatDeep} />
        </linearGradient>
        <linearGradient id={`top-${uid}`} x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor={lighten(coatTop, isGlossy ? 0.18 : 0.06)} />
          <stop offset="1" stopColor={lighten(coat, 0.02)} />
        </linearGradient>
        <linearGradient id={`gloss-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity={isGlossy ? 0.42 : 0.16} />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`gold-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f0d799" />
          <stop offset="0.5" stopColor="#d5b06a" />
          <stop offset="1" stopColor="#9f7a3c" />
        </linearGradient>
        <linearGradient id={`stand-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f8efe2" />
          <stop offset="1" stopColor="#dcc9b1" />
        </linearGradient>
        <linearGradient id={`goldflake-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f4dc9f" />
          <stop offset="0.5" stopColor="#d5b06a" />
          <stop offset="1" stopColor="#a6803f" />
        </linearGradient>
        <radialGradient id={`blueberry-${uid}`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#9fb0dd" />
          <stop offset="0.45" stopColor="#4e5f8f" />
          <stop offset="1" stopColor="#2c3757" />
        </radialGradient>
        <radialGradient id={`shadow-${uid}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#241512" stopOpacity={0.32} />
          <stop offset="0.65" stopColor="#241512" stopOpacity={0.12} />
          <stop offset="1" stopColor="#241512" stopOpacity={0} />
        </radialGradient>
        <filter id={`soft-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <filter id={`blur-${uid}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>

      {stand && (
        <g>
          <ellipse cx={CX} cy={400} rx={178} ry={26} fill={`url(#shadow-${uid})`} />
          {/* основание подставки */}
          <ellipse cx={CX} cy={392} rx={74} ry={13} fill={darken("#e5d3bc", 0.18)} />
          <ellipse cx={CX} cy={389} rx={74} ry={13} fill={`url(#stand-${uid})`} />
          <path d={`M ${CX - 13} 372 L ${CX - 17} 389 A 17 5 0 0 0 ${CX + 17} 389 L ${CX + 13} 372 Z`} fill={darken("#eadbc6", 0.1)} />
          <ellipse cx={CX} cy={372} rx={132} ry={24} fill={darken("#eadbc6", 0.2)} />
          <ellipse cx={CX} cy={368} rx={132} ry={23} fill={`url(#stand-${uid})`} />
          <ellipse cx={CX} cy={367} rx={124} ry={20} fill="none" stroke={`url(#gold-${uid})`} strokeWidth={1.6} opacity={0.85} />
        </g>
      )}

      {/* Ярусы снизу вверх */}
      {tiers.map((tier, index) => {
        const { r, topY, baseY, ry } = tier;
        const sidePath = `M ${CX - r} ${topY} L ${CX - r} ${baseY - 2} A ${r} ${ry} 0 0 0 ${CX + r} ${baseY - 2} L ${CX + r} ${topY} Z`;
        return (
          <g key={index}>
            {/* мягкая тень от верхнего яруса */}
            {index > 0 && (
              <ellipse cx={CX} cy={baseY + ry * 0.55} rx={r * 1.02} ry={ry * 0.9} fill={darken(coat, 0.45)} opacity={0.28} filter={`url(#blur-${uid})`} />
            )}
            <path d={sidePath} fill={`url(#side-${uid})`} />
            <path
              d={`M ${CX - r + 5} ${topY + 14} L ${CX - r + 5} ${baseY - ry * 0.65}`}
              stroke="#ffffff"
              strokeWidth={r * 0.065}
              strokeLinecap="round"
              opacity={isGlossy ? 0.32 : 0.14}
              filter={`url(#blur-${uid})`}
            />
            <ellipse cx={CX} cy={topY} rx={r} ry={ry} fill={`url(#top-${uid})`} />
            <ellipse cx={CX} cy={topY} rx={r} ry={ry} fill={`url(#gloss-${uid})`} />
            <ellipse cx={CX} cy={topY} rx={r - 1} ry={ry - 1} fill="none" stroke={lighten(coat, 0.3)} strokeWidth={1.2} opacity={0.5} />

            {/* кремовый бортик из мелких точек по переднему краю */}
            {Array.from({ length: 13 }).map((_, dotIndex) => {
              const deg = 16 + (dotIndex * 148) / 12;
              const p = ellipsePoint(CX, topY, r - 5, ry - 1, deg);
              return <circle key={dotIndex} cx={p.x} cy={p.y} r={Math.max(2.6, r * 0.032)} fill={creamColor} opacity={0.96} />;
            })}

            {renderDecor(tier, index)}
          </g>
        );
      })}

      {/* Надпись на нижнем ярусе */}
      {inscription && (
        <g transform={`translate(${CX - plaqueWidth / 2} ${plaqueY - 15})`}>
          <rect x={0} y={0} width={plaqueWidth} height={30} rx={15} fill="#fbf4e8" opacity={0.96} />
          <rect x={1.2} y={1.2} width={plaqueWidth - 2.4} height={27.6} rx={13.8} fill="none" stroke="#d5b06a" strokeWidth={1.1} />
          <text
            x={plaqueWidth / 2}
            y={20.3}
            textAnchor="middle"
            fontFamily="Prata, Georgia, 'Times New Roman', serif"
            fontSize={plaqueFont}
            fill="#3a221b"
          >
            {inscription}
          </text>
        </g>
      )}

      {/* Шоколадный бант — только на одноярусном торте */}
      {decor.has("bow") && config.tiers === 1 && (
        <Bow x={CX} y={topTier.topY - 10} scale={1.02} />
      )}

      {/* Свечи */}
      {Array.from({ length: candleCount }).map((_, i) => {
        const count = candleCount;
        const usable = topTier.r * 1.15;
        const x = CX - usable / 2 + (usable * i) / Math.max(1, count - 1) + (count === 1 ? usable / 2 : 0);
        const y = candleRowY + Math.abs(i - (count - 1) / 2) * 2.4;
        const color = ["#f6ead9", "#a32c4e", "#d5b06a", "#c18a5a"][i % 4];
        const topY = y - 42;
        return (
          <g key={i}>
            <rect x={x - 3.5} y={y - 40} width={7} height={42} rx={3.5} fill={color} stroke={darken(color, 0.18)} strokeWidth={0.7} />
            <path d={`M ${x - 3.5} ${y - 30} L ${x + 3.5} ${y - 34} M ${x - 3.5} ${y - 22} L ${x + 3.5} ${y - 26}`} stroke={lighten(color, 0.45)} strokeWidth={1.6} opacity={0.8} />
            <ellipse cx={x} cy={topY - 9} rx={7} ry={9} fill="#ffb347" opacity={0.28} filter={`url(#blur-${uid})`} />
            <path d={`M ${x} ${topY - 18} C ${x + 6} ${topY - 8} ${x + 5} ${topY - 1} ${x} ${topY} C ${x - 5} ${topY - 1} ${x - 6} ${topY - 8} ${x} ${topY - 18} Z`} fill="#f6a623" />
            <path d={`M ${x} ${topY - 10} C ${x + 2.4} ${topY - 5} ${x + 2} ${topY - 1} ${x} ${topY - 0.5} C ${x - 2} ${topY - 1} ${x - 2.4} ${topY - 5} ${x} ${topY - 10} Z`} fill="#fff1c4" />
          </g>
        );
      })}

      {/* Топпер */}
      {config.topper === "arch" && (
        <g>
          <path
            d={`M ${CX - topTier.r * 0.42} ${topTier.topY - 2} L ${CX - topTier.r * 0.42} ${topTier.topY - 26} A ${topTier.r * 0.42} ${topTier.r * 0.42} 0 0 1 ${CX + topTier.r * 0.42} ${topTier.topY - 26} L ${CX + topTier.r * 0.42} ${topTier.topY - 2}`}
            fill="none"
            stroke={`url(#gold-${uid})`}
            strokeWidth={4.6}
            strokeLinecap="round"
          />
        </g>
      )}
      {config.topper === "crown" && (
        <g transform={`translate(${CX} ${topTier.topY - 14})`}>
          <path d="M -20 0 L -24 -22 L -10 -11 L 0 -28 L 10 -11 L 24 -22 L 20 0 Z" fill={`url(#gold-${uid})`} stroke="#b58b45" strokeWidth={1} strokeLinejoin="round" />
          <rect x={-21} y={-2} width={42} height={7} rx={3} fill="#d5b06a" stroke="#b58b45" strokeWidth={0.8} />
          <circle cx={0} cy={-19} r={2.6} fill="#f6e3b4" />
          <circle cx={-20} cy={-18} r={2.2} fill="#f6e3b4" />
          <circle cx={20} cy={-18} r={2.2} fill="#f6e3b4" />
        </g>
      )}
      {(config.topper === "birthday" || config.topper === "love") && (
        <g>
          <line x1={CX} y1={topTier.topY - 2} x2={CX} y2={topTier.topY - 34} stroke="#c9a45f" strokeWidth={3} strokeLinecap="round" />
          <text
            x={CX}
            y={topTier.topY - 36}
            textAnchor="middle"
            fontFamily="Prata, Georgia, serif"
            fontSize={config.topper === "love" ? 23 : 15}
            fontStyle={config.topper === "love" ? "italic" : "normal"}
            fill="#b58b45"
            stroke="#fbf4e8"
            strokeWidth={0.6}
            paintOrder="stroke"
          >
            {config.topper === "love" ? "Love" : "Happy Birthday"}
          </text>
        </g>
      )}
    </svg>
  );
}
