"use client";

import { useEffect, useMemo, useRef, useState, type ComponentRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { lighten } from "@/lib/colors";
import { COATINGS, CREAMS, INSCRIPTION_MAX_LENGTH } from "@/lib/menu";
import { getMenu } from "@/lib/pricing";
import type { CakeConfig, CoatingOption, CreamOption, SizeId, TierCount } from "@/lib/types";

/* ------------------------------- Типы и утилиты ------------------------------ */

export type ViewerCommandType = "reset" | "rotateLeft" | "rotateRight" | "zoomIn" | "zoomOut";

export interface ViewerCommand {
  nonce: number;
  type: ViewerCommandType;
}

export interface CakeSceneProps {
  config: CakeConfig;
  autoRotate?: boolean;
  command?: ViewerCommand | null;
  interactive?: boolean;
  enableZoom?: boolean;
  onReady?: () => void;
}

const SIZE_SCALE: Record<SizeId, number> = { s: 0.86, m: 1, l: 1.1 };
const PLATE_TOP = 0.345;

interface Tier3D {
  r: number;
  h: number;
  bottom: number;
  top: number;
}

function tierDims(count: TierCount): { r: number; h: number }[] {
  if (count === 3) {
    return [
      { r: 0.96, h: 0.56 },
      { r: 0.7, h: 0.48 },
      { r: 0.45, h: 0.42 },
    ];
  }
  if (count === 2) {
    return [
      { r: 0.94, h: 0.62 },
      { r: 0.64, h: 0.52 },
    ];
  }
  return [{ r: 0.93, h: 0.72 }];
}

function buildTiers(count: TierCount, size: SizeId): Tier3D[] {
  const scale = SIZE_SCALE[size];
  let y = PLATE_TOP;
  return tierDims(count).map((dim, index, arr) => {
    const h = dim.h * scale;
    const r = dim.r * scale;
    const bottom = y;
    const top = y + h;
    y = top - (index < arr.length - 1 ? 0.004 : 0);
    return { r, h, bottom, top };
  });
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function tierProfile(r: number, h: number, bevel: number): THREE.Vector2[] {
  const b = Math.min(bevel, h / 2.5, r / 2.5);
  const pts: THREE.Vector2[] = [];
  pts.push(new THREE.Vector2(0.0001, 0));
  pts.push(new THREE.Vector2(r - b, 0));
  const segs = 7;
  for (let i = 1; i <= segs; i++) {
    const a = -Math.PI / 2 + (i / segs) * (Math.PI / 2);
    pts.push(new THREE.Vector2(r - b + Math.cos(a) * b, b + Math.sin(a) * b));
  }
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * (Math.PI / 2);
    pts.push(new THREE.Vector2(r - b + Math.cos(a) * b, h - b + Math.sin(a) * b));
  }
  pts.push(new THREE.Vector2(0.0001, h));
  return pts;
}

const GOLD = { color: "#d5b06a", metalness: 0.92, roughness: 0.24 } as const;

/* ------------------------------ Текстуры надписей ---------------------------- */

function useCanvasTexture(
  draw: (ctx: CanvasRenderingContext2D, width: number, height: number) => void,
  deps: unknown[],
  width = 1024,
  height = 256,
): THREE.CanvasTexture | null {
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    let cancelled = false;
    let current: THREE.CanvasTexture | null = null;

    const render = () => {
      if (cancelled) return;
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      draw(ctx, width, height);
      const next = new THREE.CanvasTexture(canvas);
      next.colorSpace = THREE.SRGBColorSpace;
      next.anisotropy = 8;
      next.needsUpdate = true;
      const previous = current;
      current = next;
      setTexture(next);
      previous?.dispose();
    };

    render();
    let alive = true;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (alive) render();
      });
    }
    return () => {
      alive = false;
      cancelled = true;
      current?.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return texture;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawFittedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  baseline: number,
  maxWidth: number,
  fontSize: number,
  fontWeight = 400,
  fontStyle = "normal",
) {
  let size = fontSize;
  const family = '"Prata", Georgia, "Times New Roman", serif';
  ctx.font = `${fontStyle} ${fontWeight} ${size}px ${family}`;
  while (ctx.measureText(text).width > maxWidth && size > 28) {
    size -= 4;
    ctx.font = `${fontStyle} ${fontWeight} ${size}px ${family}`;
  }
  ctx.fillText(text, centerX, baseline);
}

/* ---------------------------------- Сцена ----------------------------------- */

function StudioEnvironment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const rt = pmrem.fromScene(room, 0.04);
    // Императивная настройка окружения Three.js для PBR-материалов (без сетевых HDR).
    // eslint-disable-next-line react-hooks/immutability
    scene.environment = rt.texture;
    scene.environmentIntensity = 0.5;
    return () => {
      scene.environment = null;
      rt.dispose();
      pmrem.dispose();
      room.dispose();
    };
  }, [gl, scene]);
  return null;
}

function CameraRig({
  baseRadius,
  targetY,
  autoRotate,
  command,
  interactive,
  enableZoom,
}: {
  baseRadius: number;
  targetY: number;
  autoRotate: boolean;
  command: ViewerCommand | null | undefined;
  interactive: boolean;
  enableZoom: boolean;
}) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const { camera } = useThree();
  const target = useMemo(() => new THREE.Vector3(0, targetY, 0), [targetY]);
  const initial = useMemo(
    () => ({ radius: baseRadius, phi: 1.3, theta: 0.17 }),
    [baseRadius],
  );
  const anim = useRef<{
    from: { radius: number; phi: number; theta: number };
    to: { radius: number; phi: number; theta: number };
    start: number;
    duration: number;
  } | null>(null);

  const readCurrent = () => {
    const offset = camera.position.clone().sub(target);
    const sph = new THREE.Spherical().setFromVector3(offset);
    return { radius: sph.radius, phi: sph.phi, theta: sph.theta };
  };

  useEffect(() => {
    const pos = new THREE.Vector3().setFromSpherical(
      new THREE.Spherical(initial.radius, initial.phi, initial.theta),
    ).add(target);
    camera.position.copy(pos);
    camera.lookAt(target);
    const controls = controlsRef.current;
    if (controls) {
      controls.target.copy(target);
      controls.update();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial.radius, initial.phi, target.y]);

  useEffect(() => {
    if (!command) return;
    const from = readCurrent();
    const to = { ...from };
    if (command.type === "reset") {
      to.radius = initial.radius;
      to.phi = initial.phi;
      to.theta = initial.theta;
    } else if (command.type === "rotateLeft") {
      to.theta = from.theta + 0.6;
    } else if (command.type === "rotateRight") {
      to.theta = from.theta - 0.6;
    } else if (command.type === "zoomIn") {
      to.radius = Math.max(initial.radius * 0.6, from.radius * 0.84);
    } else if (command.type === "zoomOut") {
      to.radius = Math.min(initial.radius * 1.45, from.radius * 1.19);
    }
    if (command.type !== "reset") {
      while (to.theta - from.theta > Math.PI) to.theta -= Math.PI * 2;
      while (to.theta - from.theta < -Math.PI) to.theta += Math.PI * 2;
    }
    anim.current = { from, to, start: performance.now(), duration: 640 };
    if (controlsRef.current) controlsRef.current.autoRotate = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [command?.nonce]);

  useFrame(() => {
    const a = anim.current;
    if (!a) return;
    const controls = controlsRef.current;
    const t = Math.min(1, (performance.now() - a.start) / a.duration);
    const e = 1 - Math.pow(1 - t, 3);
    const radius = a.from.radius + (a.to.radius - a.from.radius) * e;
    const phi = a.from.phi + (a.to.phi - a.from.phi) * e;
    const theta = a.from.theta + (a.to.theta - a.from.theta) * e;
    const pos = new THREE.Vector3()
      .setFromSpherical(new THREE.Spherical(radius, phi, theta))
      .add(target);
    camera.position.copy(pos);
    camera.lookAt(target);
    if (controls) controls.target.copy(target);
    if (t >= 1) {
      anim.current = null;
      if (controls) {
        controls.autoRotate = autoRotate;
        controls.update();
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      enableRotate={interactive}
      enableZoom={interactive && enableZoom}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.72}
      zoomSpeed={0.8}
      minDistance={initial.radius * 0.55}
      maxDistance={initial.radius * 1.55}
      minPolarAngle={0.55}
      maxPolarAngle={1.52}
      autoRotate={autoRotate}
      autoRotateSpeed={1.1}
      onStart={() => {
        anim.current = null;
        if (controlsRef.current) controlsRef.current.autoRotate = autoRotate;
      }}
    />
  );
}

/* ------------------------------- Элементы торта ------------------------------ */

function TierMesh({
  tier,
  coating,
  isTop,
}: {
  tier: Tier3D;
  coating: CoatingOption;
  isTop: boolean;
}) {
  const profile = useMemo(() => tierProfile(tier.r, tier.h, 0.055), [tier.r, tier.h]);
  const glossy = coating.roughness < 0.5;
  const velvet = coating.roughness > 0.8;

  return (
    <group>
      <mesh position={[0, tier.bottom, 0]} castShadow>
        <latheGeometry args={[profile, 64]} />
        <meshPhysicalMaterial
          color={coating.color}
          roughness={coating.roughness}
          metalness={coating.metalness}
          clearcoat={glossy ? 1 : 0.04}
          clearcoatRoughness={glossy ? 0.07 : 0.55}
          sheen={velvet ? 1 : 0}
          sheenRoughness={0.72}
          sheenColor={lighten(coating.color, 0.4)}
          envMapIntensity={glossy ? 1.1 : 0.6}
        />
      </mesh>
      {/* тонкая золотая лента у основания яруса */}
      <mesh position={[0, tier.bottom + 0.036, 0]}>
        <cylinderGeometry args={[tier.r + 0.007, tier.r + 0.009, 0.036, 64, 1, true]} />
        <meshStandardMaterial {...GOLD} envMapIntensity={1.2} />
      </mesh>
      {!isTop && (
        <mesh position={[0, tier.top - 0.004, 0]}>
          <cylinderGeometry args={[tier.r - 0.004, tier.r - 0.004, 0.02, 64]} />
          <meshStandardMaterial color={lighten(coating.color, 0.06)} roughness={coating.roughness} metalness={coating.metalness} />
        </mesh>
      )}
    </group>
  );
}

function CreamDots({ tier, cream, phase = 0 }: { tier: Tier3D; cream: CreamOption; phase?: number }) {
  const count = tier.r > 0.85 ? 28 : tier.r > 0.6 ? 22 : 15;
  const dotR = Math.min(0.044, Math.max(0.03, tier.r * 0.052));
  const radius = tier.r - dotR * 1.05;
  return (
    <group>
      {Array.from({ length: count }).map((_, i) => {
        const a = (i / count) * Math.PI * 2 + phase;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * radius, tier.top - dotR * 0.1, Math.sin(a) * radius]}
            scale={[1, 0.82, 1]}
          >
            <sphereGeometry args={[dotR, 14, 10]} />
            <meshPhysicalMaterial
              color={cream.color}
              roughness={0.5}
              clearcoat={0.3}
              clearcoatRoughness={0.35}
              sheen={0.4}
              sheenColor={lighten(cream.color, 0.3)}
            />
          </mesh>
        );
      })}
    </group>
  );
}

const RASPBERRY_CELLS: [number, number, number][] = [
  [0, 0.01, 0],
  [0.038, 0.005, 0.008],
  [-0.038, 0.005, 0.008],
  [0.018, 0.048, 0.022],
  [-0.018, 0.048, 0.022],
  [0.018, 0.048, -0.022],
  [-0.018, 0.048, -0.022],
  [0.02, 0.006, -0.038],
  [-0.02, 0.006, -0.038],
  [0, 0.032, 0.042],
  [0.022, -0.034, 0.02],
  [-0.022, -0.034, 0.02],
  [0, -0.038, -0.024],
];

const BLACKBERRY_CELLS: [number, number, number][] = [
  [0, 0.015, 0],
  [0.036, 0.0, 0.012],
  [-0.036, 0.0, 0.012],
  [0.02, 0.045, 0.015],
  [-0.02, 0.045, 0.015],
  [0.0, 0.0, -0.038],
  [0.03, -0.032, -0.01],
  [-0.03, -0.032, -0.01],
  [0.024, 0.018, 0.04],
  [-0.024, 0.018, 0.04],
];

function BerryCluster({
  position,
  type,
  scale = 1,
}: {
  position: [number, number, number];
  type: number;
  scale?: number;
}) {
  if (type === 2) {
    return (
      <mesh position={[position[0], position[1] + 0.052 * scale, position[2]]} scale={[1, 0.92, 1]}>
        <sphereGeometry args={[0.055 * scale, 18, 14]} />
        <meshPhysicalMaterial color="#4d5e8f" roughness={0.36} clearcoat={0.6} clearcoatRoughness={0.3} />
      </mesh>
    );
  }
  const cells = type === 0 ? RASPBERRY_CELLS : BLACKBERRY_CELLS;
  const color = type === 0 ? "#b42a4c" : "#3b2038";
  const colorAlt = type === 0 ? "#c93a5c" : "#4d2a49";
  return (
    <group position={[position[0], position[1] + 0.04 * scale, position[2]]}>
      {cells.map(([dx, dy, dz], i) => (
        <mesh key={i} position={[dx * scale, dy * scale, dz * scale]}>
          <sphereGeometry args={[(type === 0 ? 0.031 : 0.033) * scale, 12, 9]} />
          <meshPhysicalMaterial
            color={i % 3 === 0 ? colorAlt : color}
            roughness={0.42}
            clearcoat={0.35}
            clearcoatRoughness={0.35}
          />
        </mesh>
      ))}
    </group>
  );
}

function BerriesDecor({ tiers }: { tiers: Tier3D[] }) {
  const placements = useMemo(() => {
    const list: { position: [number, number, number]; type: number; scale: number }[] = [];
    tiers.forEach((tier, ti) => {
      const count = tier.r > 0.85 ? 10 : tier.r > 0.6 ? 8 : 5;
      const offset = ti * 0.55 + 0.25;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + offset;
        const rr = tier.r - 0.11;
        list.push({
          position: [Math.cos(a) * rr, tier.top, Math.sin(a) * rr],
          type: (i + ti) % 3,
          scale: tier.r > 0.6 ? 0.95 : 0.82,
        });
      }
    });
    return list;
  }, [tiers]);

  return (
    <group>
      {placements.map((p, i) => (
        <BerryCluster key={i} position={p.position} type={p.type} scale={p.scale} />
      ))}
    </group>
  );
}

function CascadeDecor({ tiers }: { tiers: Tier3D[] }) {
  const placements = useMemo(() => {
    const rng = mulberry32(137 + tiers.length);
    const top = tiers[tiers.length - 1];
    const bottom = tiers[0];
    const startY = top.top - 0.012;
    const endY = tiers.length === 1 ? top.top - 0.008 : bottom.top + 0.07;
    const count = tiers.length === 1 ? 8 : 16;
    const list: { position: [number, number, number]; type: number; scale: number }[] = [];
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const y = startY + (endY - startY) * t;
      const tier =
        [...tiers].reverse().find((tr) => y <= tr.top + 0.015 && y >= tr.bottom - 0.05) ?? bottom;
      const phi = 0.25 + 0.62 * Math.sin(t * Math.PI * 1.05) + 0.12 * t + (rng() - 0.5) * 0.12;
      const rr = tier.r + 0.038;
      list.push({
        position: [Math.sin(phi) * rr, y, Math.cos(phi) * rr],
        type: i % 3,
        scale: 0.82 + (i % 2) * 0.12,
      });
      if (tiers.length === 1 && i === count - 1) break;
    }
    return list;
  }, [tiers]);

  return (
    <group>
      {placements.map((p, i) => (
        <BerryCluster key={i} position={p.position} type={p.type} scale={p.scale} />
      ))}
    </group>
  );
}

function GoldDecor({ tiers }: { tiers: Tier3D[] }) {
  const flakes = useMemo(() => {
    const rng = mulberry32(907);
    const list: { pos: [number, number, number]; rot: [number, number, number]; size: [number, number, number] }[] = [];
    tiers.forEach((tier, ti) => {
      const n = ti === 0 ? 15 : ti === 1 ? 11 : 8;
      for (let i = 0; i < n; i++) {
        const a = rng() * Math.PI * 2;
        const y = tier.bottom + 0.11 + rng() * (tier.h - 0.2);
        const rr = tier.r + 0.014;
        const s = 0.045 + rng() * 0.05;
        list.push({
          pos: [Math.cos(a) * rr, y, Math.sin(a) * rr],
          rot: [rng() * Math.PI, -a + Math.PI / 2, rng() * Math.PI],
          size: [s, s * (0.6 + rng() * 0.5), 0.008],
        });
      }
      // немного золота на верхней поверхности
      for (let i = 0; i < 5; i++) {
        const a = rng() * Math.PI * 2;
        const rr = tier.r * (0.3 + rng() * 0.45);
        const s = 0.04 + rng() * 0.035;
        list.push({
          pos: [Math.cos(a) * rr, tier.top + 0.012, Math.sin(a) * rr],
          rot: [-Math.PI / 2 + (rng() - 0.5) * 0.4, rng() * Math.PI, 0],
          size: [s, s * 0.8, 0.006],
        });
      }
    });
    return list;
  }, [tiers]);

  return (
    <group>
      {flakes.map((f, i) => (
        <mesh key={i} position={f.pos} rotation={f.rot} scale={f.size}>
          <boxGeometry args={[2, 2, 2]} />
          <meshStandardMaterial
            color="#e0bb72"
            metalness={1}
            roughness={0.2}
            emissive="#5a3d0e"
            emissiveIntensity={0.35}
            envMapIntensity={1.6}
          />
        </mesh>
      ))}
    </group>
  );
}

function Flower3D({
  position,
  rotation,
  tone,
  scale = 1,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  tone: number;
  scale?: number;
}) {
  const palette = ["#fbf4ea", "#f4dbe1", "#f5e4d2"];
  const color = palette[tone % palette.length];
  {
    /* лепестки */
  }
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {[0, 1].map((layer) =>
        Array.from({ length: 6 }).map((_, i) => {
          const a = (i / 6) * Math.PI * 2 + layer * (Math.PI / 6);
          const dist = layer === 0 ? 0.085 : 0.055;
          return (
            <mesh
              key={`${layer}-${i}`}
              position={[Math.cos(a) * dist, 0.02 + layer * 0.02, Math.sin(a) * dist]}
              rotation={[0.22, -a, 0]}
              scale={[layer === 0 ? 0.085 : 0.06, 0.028, layer === 0 ? 0.052 : 0.04]}
            >
              <sphereGeometry args={[1, 14, 10]} />
              <meshPhysicalMaterial
                color={color}
                roughness={0.55}
                sheen={0.6}
                sheenColor="#ffffff"
                clearcoat={0.15}
              />
            </mesh>
          );
        }),
      )}
      <mesh position={[0, 0.055, 0]}>
        <sphereGeometry args={[0.042, 16, 12]} />
        <meshStandardMaterial {...GOLD} />
      </mesh>
    </group>
  );
}

function FlowersDecor({ tiers }: { tiers: Tier3D[] }) {
  const placements = useMemo(() => {
    const list: {
      position: [number, number, number];
      rotation: [number, number, number];
      tone: number;
      scale: number;
    }[] = [];
    const targetIndex = tiers.length > 1 ? Math.floor((tiers.length - 1) / 2) : 0;
    const tier = tiers[targetIndex];
    const angles = [0.75, 1.85, 3.1, 4.35, 5.45];
    angles.forEach((a, i) => {
      const rr = tier.r * (i % 2 === 0 ? 0.74 : 0.55);
      list.push({
        position: [Math.cos(a) * rr, tier.top + 0.02, Math.sin(a) * rr],
        rotation: [0.16 * Math.sin(a), -a, 0.14 * Math.cos(a)],
        tone: i,
        scale: tier.r > 0.75 ? 1.05 : 0.85,
      });
    });
    const top = tiers[tiers.length - 1];
    if (top !== tier) {
      const a = 2.3;
      list.push({
        position: [Math.cos(a) * top.r * 0.6, top.top + 0.02, Math.sin(a) * top.r * 0.6],
        rotation: [0.1, -a, 0.1],
        tone: 1,
        scale: 0.8,
      });
    }
    return list;
  }, [tiers]);

  return (
    <group>
      {placements.map((p, i) => (
        <Flower3D key={i} {...p} />
      ))}
    </group>
  );
}

function ShardsDecor({ tier }: { tier: Tier3D }) {
  const shards = useMemo(() => {
    const rng = mulberry32(311);
    const count = 10;
    return Array.from({ length: count }).map((_, i) => {
      const a = (i / count) * Math.PI * 2 + 0.3;
      const rr = tier.r * (0.5 + rng() * 0.28);
      return {
        position: [Math.cos(a) * rr, tier.top + 0.13 + rng() * 0.03, Math.sin(a) * rr] as [number, number, number],
        rotation: [(rng() - 0.5) * 0.3, Math.PI / 2 - a, (rng() - 0.5) * 0.55 + (i % 2 === 0 ? 0.25 : -0.25)] as [number, number, number],
        scale: [0.075 + rng() * 0.035, 0.2 + rng() * 0.1, 0.016] as [number, number, number],
        tone: i % 3 === 0 ? 1 : 0,
      };
    });
  }, [tier]);

  return (
    <group>
      {shards.map((s, i) => (
        <mesh key={i} position={s.position} rotation={s.rotation} scale={s.scale}>
          <sphereGeometry args={[1, 16, 12]} />
          <meshPhysicalMaterial
            color={s.tone === 0 ? "#4a2a1e" : "#f3e5cf"}
            roughness={s.tone === 0 ? 0.3 : 0.42}
            clearcoat={0.5}
            clearcoatRoughness={0.25}
          />
        </mesh>
      ))}
    </group>
  );
}

const MERINGUE_PROFILE = (() => {
  const pts: THREE.Vector2[] = [];
  const steps = 18;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const r = 0.122 * Math.pow(Math.sin(Math.PI * (0.06 + 0.9 * t)), 0.9) * (1 - 0.28 * t) + (1 - t) * 0.012;
    pts.push(new THREE.Vector2(Math.max(0.001, r), 0.34 * t));
  }
  return pts;
})();

function Meringue3D({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <mesh position={position} scale={scale}>
      <latheGeometry args={[MERINGUE_PROFILE, 28]} />
      <meshPhysicalMaterial
        color="#fbf1e1"
        roughness={0.62}
        clearcoat={0.22}
        clearcoatRoughness={0.5}
        sheen={0.5}
        sheenColor="#ffffff"
      />
    </mesh>
  );
}

function MeringueDecor({ tiers }: { tiers: Tier3D[] }) {
  const placements = useMemo(() => {
    const list: { position: [number, number, number]; scale: number }[] = [];
    const tiersToUse = tiers.length === 1 ? [tiers[0]] : [tiers[1], tiers[tiers.length - 1]];
    tiersToUse.forEach((tier, ti) => {
      const count = tier.r > 0.8 ? 7 : 5;
      const base = ti === 0 ? 0.35 : 0.85;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + base;
        const rr = tier.r * 0.76;
        list.push({
          position: [Math.cos(a) * rr, tier.top, Math.sin(a) * rr],
          scale: tier.r > 0.8 ? 0.95 : 0.8,
        });
      }
    });
    return list;
  }, [tiers]);

  return (
    <group>
      {placements.map((p, i) => (
        <Meringue3D key={i} position={p.position} scale={p.scale} />
      ))}
    </group>
  );
}

const MACARON_COLORS = ["#e9b7c4", "#dcc7a3", "#b8c3a1", "#f1dccb", "#d9a6b5", "#c9b9da"];

function Macaron3D({
  position,
  rotationY,
  color,
  scale = 1,
}: {
  position: [number, number, number];
  rotationY: number;
  color: string;
  scale?: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <mesh position={[0, 0.036, 0]} scale={[1, 0.5, 1]}>
        <sphereGeometry args={[0.085, 22, 14]} />
        <meshPhysicalMaterial color={color} roughness={0.58} sheen={0.35} sheenColor={lighten(color, 0.4)} />
      </mesh>
      <mesh position={[0, 0.07, 0]} scale={[0.94, 0.42, 0.94]}>
        <sphereGeometry args={[0.083, 22, 14]} />
        <meshPhysicalMaterial color={lighten(color, 0.1)} roughness={0.58} sheen={0.35} sheenColor={lighten(color, 0.45)} />
      </mesh>
      <mesh position={[0, 0.053, 0]}>
        <cylinderGeometry args={[0.074, 0.074, 0.028, 24]} />
        <meshStandardMaterial color="#fbf1e0" roughness={0.6} />
      </mesh>
    </group>
  );
}

function MacaronsDecor({ tier, tiersCount }: { tier: Tier3D; tiersCount: number }) {
  const items = useMemo(() => {
    const count = tiersCount === 3 ? 5 : 6;
    const rr = tier.r * 0.74;
    return Array.from({ length: count }).map((_, i) => {
      const a = (i / count) * Math.PI * 2 + 0.35;
      const tie = i % 2;
      const y = tier.top + (tiersCount === 1 ? 0.27 * tie + 0.005 : 0.01);
      return {
        position: [Math.cos(a) * rr, y, Math.sin(a) * rr] as [number, number, number],
        rotationY: a + i,
        color: MACARON_COLORS[i % MACARON_COLORS.length],
        scale: tier.r > 0.8 ? 0.98 : 0.84,
      };
    });
  }, [tier, tiersCount]);

  return (
    <group>
      {items.map((m, i) => (
        <Macaron3D key={i} {...m} />
      ))}
    </group>
  );
}

function BowDecor({ tier }: { tier: Tier3D }) {
  return (
    <group position={[0, tier.top + 0.012, tier.r * 0.26]} rotation={[0, 0, 0]} scale={Math.max(0.82, tier.r * 0.98)}>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 0.17, 0.2, 0]} rotation={[0, 0, side * -0.32]} scale={[1, 0.78, 0.46]}>
            <torusGeometry args={[0.15, 0.05, 16, 40]} />
            <meshPhysicalMaterial color="#4d2b1e" roughness={0.32} clearcoat={0.55} clearcoatRoughness={0.25} />
          </mesh>
          <mesh position={[side * 0.15, -0.02, 0.02]} rotation={[0, 0, side * 2.5]} scale={[1, 1, 0.3]}>
            <coneGeometry args={[0.085, 0.3, 4]} />
            <meshPhysicalMaterial color="#57301f" roughness={0.34} clearcoat={0.5} clearcoatRoughness={0.25} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.1, 0.03]} scale={[0.75, 0.95, 0.65]}>
        <sphereGeometry args={[0.085, 20, 16]} />
        <meshPhysicalMaterial color="#6a3c2a" roughness={0.3} clearcoat={0.55} clearcoatRoughness={0.25} />
      </mesh>
    </group>
  );
}

/* ---------------------------------- Свечи ----------------------------------- */

const CANDLE_COLORS = ["#f6ead9", "#a32c4e", "#d5b06a", "#c18a5a"];

function Candle({ position, height, color, index }: { position: [number, number, number]; height: number; color: string; index: number }) {
  const flameRef = useRef<THREE.Group>(null);
  const phase = index * 1.73;
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const g = flameRef.current;
    if (!g) return;
    const flicker = 1 + Math.sin(t * 9 + phase) * 0.13 + Math.sin(t * 23 + phase * 2) * 0.05;
    g.scale.set(1 + Math.sin(t * 13 + phase) * 0.06, flicker, 1 + Math.cos(t * 11 + phase) * 0.06);
    g.rotation.z = Math.sin(t * 6 + phase) * 0.08;
  });
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]}>
        <cylinderGeometry args={[0.028, 0.03, height, 18]} />
        <meshPhysicalMaterial color={color} roughness={0.42} clearcoat={0.35} clearcoatRoughness={0.4} />
      </mesh>
      {/* декоративные полоски на свече */}
      <mesh position={[0, height * 0.35, 0]}>
        <cylinderGeometry args={[0.0305, 0.0305, 0.02, 18, 1, true]} />
        <meshStandardMaterial color={lighten(color, 0.55)} roughness={0.5} />
      </mesh>
      <mesh position={[0, height * 0.65, 0]}>
        <cylinderGeometry args={[0.0302, 0.0302, 0.02, 18, 1, true]} />
        <meshStandardMaterial color={lighten(color, 0.55)} roughness={0.5} />
      </mesh>
      <mesh position={[0, height + 0.025, 0]}>
        <cylinderGeometry args={[0.004, 0.004, 0.05, 6]} />
        <meshStandardMaterial color="#2a1b16" />
      </mesh>
      <group ref={flameRef} position={[0, height + 0.075, 0]}>
        <mesh scale={[1, 2.2, 1]}>
          <sphereGeometry args={[0.034, 14, 12]} />
          <meshBasicMaterial color="#ff9d2e" toneMapped={false} />
        </mesh>
        <mesh position={[0, -0.018, 0]} scale={[0.55, 1.25, 0.55]}>
          <sphereGeometry args={[0.034, 12, 10]} />
          <meshBasicMaterial color="#fff3c2" toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

function Candles({
  tier,
  count,
  hasTopper,
}: {
  tier: Tier3D;
  count: number;
  hasTopper: boolean;
}) {
  if (count <= 0) return null;
  const candleH = Math.min(0.38, Math.max(0.3, tier.h * 0.74));
  const spread = tier.r * 0.52;
  const zFront = tier.r * (hasTopper ? 0.3 : 0.16);
  const items = Array.from({ length: count }).map((_, i) => {
    const x = count === 1 ? 0 : -spread + (spread * 2 * i) / (count - 1);
    const z = zFront - Math.abs(x) * 0.18;
    return {
      position: [x, tier.top + 0.004, z] as [number, number, number],
      color: CANDLE_COLORS[i % CANDLE_COLORS.length],
    };
  });
  return (
    <group>
      {items.map((item, i) => (
        <Candle key={i} position={item.position} height={candleH} color={item.color} index={i} />
      ))}
      {count > 0 && (
        <pointLight
          position={[0, tier.top + candleH + 0.35, zFront + 0.3]}
          color="#ffb86b"
          intensity={2.2}
          distance={2.4}
          decay={2}
        />
      )}
    </group>
  );
}

/* --------------------------------- Топперы ---------------------------------- */

function Topper({
  kind,
  tier,
  texture,
}: {
  kind: string;
  tier: Tier3D;
  texture: THREE.CanvasTexture | null;
}) {
  if (kind === "none") return null;
  const s = Math.max(0.72, Math.min(1.05, tier.r / 0.64));

  if (kind === "arch") {
    const radius = 0.3 * s;
    return (
      <group position={[0, tier.top, 0]}>
        <mesh position={[0, 0.04 + radius + 0.28 * s, 0]}>
          <torusGeometry args={[radius, 0.016 * s, 14, 56, Math.PI]} />
          <meshStandardMaterial {...GOLD} envMapIntensity={1.4} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * radius, 0.04 + (radius + 0.28 * s) / 2, 0]}>
            <cylinderGeometry args={[0.016 * s, 0.016 * s, radius + 0.28 * s, 12]} />
            <meshStandardMaterial {...GOLD} envMapIntensity={1.4} />
          </mesh>
        ))}
      </group>
    );
  }

  if (kind === "crown") {
    return (
      <group position={[0, tier.top + 0.02, 0]} scale={s * 1.15}>
        <mesh position={[0, 0.07, 0]}>
          <cylinderGeometry args={[0.17, 0.155, 0.11, 32, 1, true]} />
          <meshStandardMaterial {...GOLD} side={THREE.DoubleSide} envMapIntensity={1.4} />
        </mesh>
        <mesh position={[0, 0.018, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.158, 0.016, 12, 40]} />
          <meshStandardMaterial {...GOLD} envMapIntensity={1.4} />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => {
          const a = (i / 5) * Math.PI * 2;
          const rr = 0.15;
          return (
            <group key={i} position={[Math.cos(a) * rr, 0.12, Math.sin(a) * rr]}>
              <mesh position={[0, 0.075, 0]}>
                <coneGeometry args={[0.045, 0.15, 14]} />
                <meshStandardMaterial {...GOLD} envMapIntensity={1.4} />
              </mesh>
              <mesh position={[0, 0.165, 0]}>
                <sphereGeometry args={[0.026, 14, 12]} />
                <meshStandardMaterial color="#f0d28e" metalness={0.9} roughness={0.2} />
              </mesh>
            </group>
          );
        })}
      </group>
    );
  }

  if (kind === "birthday" || kind === "love") {
    const boardWidth = kind === "love" ? 0.55 : 0.86;
    const boardHeight = 0.22;
    return (
      <group position={[0, tier.top + 0.02, -tier.r * 0.08]}>
        <mesh position={[0, 0.21 + 0.16, 0]}>
          <cylinderGeometry args={[0.011, 0.011, 0.44, 10]} />
          <meshStandardMaterial {...GOLD} envMapIntensity={1.4} />
        </mesh>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.07, 0.085, 0.035, 24]} />
          <meshStandardMaterial {...GOLD} envMapIntensity={1.4} />
        </mesh>
        {texture && (
          <mesh position={[0, 0.52, 0.006]}>
            <planeGeometry args={[boardWidth, boardHeight]} />
            <meshBasicMaterial map={texture} transparent side={THREE.DoubleSide} toneMapped={false} />
          </mesh>
        )}
      </group>
    );
  }

  return null;
}

/* ------------------------------- Модель торта ------------------------------- */

function CakeStand() {
  return (
    <group>
      <mesh position={[0, 0.035, 0]}>
        <cylinderGeometry args={[0.74, 0.8, 0.07, 64]} />
        <meshPhysicalMaterial color="#efe2cf" roughness={0.34} clearcoat={0.45} clearcoatRoughness={0.3} />
      </mesh>
      <mesh position={[0, 0.18, 0]}>
        <cylinderGeometry args={[0.17, 0.28, 0.24, 48]} />
        <meshPhysicalMaterial color="#eadbc6" roughness={0.36} clearcoat={0.4} clearcoatRoughness={0.3} />
      </mesh>
      <mesh position={[0, 0.315, 0]}>
        <cylinderGeometry args={[1.42, 1.3, 0.06, 72]} />
        <meshPhysicalMaterial color="#f3e8d8" roughness={0.3} clearcoat={0.5} clearcoatRoughness={0.25} />
      </mesh>
      <mesh position={[0, 0.342, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.395, 0.016, 12, 96]} />
        <meshStandardMaterial {...GOLD} envMapIntensity={1.5} />
      </mesh>
    </group>
  );
}

function Plaque({ tier, text }: { tier: Tier3D; text: string }) {
  const texture = useCanvasTexture(
    (ctx, W, H) => {
      ctx.clearRect(0, 0, W, H);
      // плашка
      roundRect(ctx, 26, 30, W - 52, H - 60, 74);
      ctx.fillStyle = "rgba(251, 244, 232, 0.97)";
      ctx.fill();
      ctx.lineWidth = 7;
      ctx.strokeStyle = "#d5b06a";
      ctx.stroke();
      // текст
      ctx.fillStyle = "#3a221b";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      drawFittedText(ctx, text, W / 2, H / 2 + 6, W - 190, 106);
    },
    [text],
  );

  if (!texture) return null;
  const arcLength = Math.min(0.84, Math.max(0.5, text.length * 0.045 + 0.28));
  const halfAngle = Math.min(0.52, arcLength / 2 / tier.r);
  const height = 0.2;
  return (
    <mesh position={[0, tier.bottom + tier.h * 0.5, 0]}>
      <cylinderGeometry
        args={[tier.r + 0.012, tier.r + 0.012, height, 48, 1, true, -halfAngle, halfAngle * 2]}
      />
      <meshStandardMaterial
        map={texture}
        transparent
        roughness={0.55}
        side={THREE.FrontSide}
        polygonOffset
        polygonOffsetFactor={-2}
      />
    </mesh>
  );
}

function CakeModel({ config }: { config: CakeConfig }) {
  const menu = getMenu();
  const coating = menu.coatings.find((c) => c.id === config.coating) ?? COATINGS[0];
  const cream = menu.creams.find((c) => c.id === config.cream) ?? CREAMS[0];
  const tiers = useMemo(() => buildTiers(config.tiers, config.size), [config.tiers, config.size]);
  const top = tiers[tiers.length - 1];
  const has = (kind: string) => config.decor.includes(kind as CakeConfig["decor"][number]);
  const decorKey = config.decor.join(",");

  const topperText = config.topper === "birthday" ? "С днём рождения" : config.topper === "love" ? "Love" : "";
  const topperTexture = useCanvasTexture(
    (ctx, W, H) => {
      ctx.clearRect(0, 0, W, H);
      const isLove = config.topper === "love";
      ctx.fillStyle = "#8e6a35";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(255, 244, 224, 0.9)";
      ctx.shadowBlur = 10;
      if (isLove) {
        ctx.font = 'italic 400 150px "Prata", Georgia, "Times New Roman", serif';
        drawFittedText(ctx, "Love", W / 2, H / 2 + 8, W - 120, 150, 400, "italic");
      } else {
        ctx.fillStyle = "#7c5a2b";
        drawFittedText(ctx, topperText, W / 2, H / 2 + 6, W - 90, 104);
      }
    },
    [topperText],
    1024,
    256,
  );
  const inscription = config.inscription.enabled ? config.inscription.text.trim().slice(0, INSCRIPTION_MAX_LENGTH) : "";

  return (
    <group>
      <CakeStand />
      {tiers.map((tier, index) => (
        <group key={index}>
          <TierMesh tier={tier} coating={coating} isTop={index === tiers.length - 1} />
          <CreamDots tier={tier} cream={cream} phase={index * 0.3} />
        </group>
      ))}

      {has("berries") && <BerriesDecor tiers={tiers} />}
      {has("cascade") && <CascadeDecor tiers={tiers} />}
      {has("gold") && <GoldDecor tiers={tiers} />}
      {has("flowers") && <FlowersDecor tiers={tiers} />}
      {has("meringue") && <MeringueDecor tiers={tiers} />}
      {has("macarons") && <MacaronsDecor tier={top} tiersCount={tiers.length} />}
      {has("bow") && config.tiers === 1 && <BowDecor tier={top} />}

      {/* Шоколадные перья рендерим поверх верхнего яруса */}
      <group key={decorKey}>
        {has("shards") && <ShardsDecor tier={top} />}
      </group>

      {inscription && <Plaque tier={tiers[0]} text={inscription} />}

      <Candles tier={top} count={Math.max(0, Math.min(8, config.candles))} hasTopper={config.topper !== "none"} />
      <Topper kind={config.topper} tier={top} texture={topperTexture} />
    </group>
  );
}

/* ---------------------------------- Обёртка --------------------------------- */

export default function CakeScene({
  config,
  autoRotate = false,
  command = null,
  interactive = true,
  enableZoom = true,
  onReady,
}: CakeSceneProps) {
  const tiers = useMemo(() => buildTiers(config.tiers, config.size), [config.tiers, config.size]);
  const totalH = tiers[tiers.length - 1].top - PLATE_TOP;
  const targetY = PLATE_TOP + totalH * 0.46 + 0.04;
  const baseRadius = 5.15 + totalH * 0.95 + (config.topper !== "none" || config.candles > 0 ? 0.25 : 0);

  return (
    <Canvas
      dpr={[1, 1.7]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ fov: 31, near: 0.1, far: 60, position: [0, 3, 6] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.06;
        onReady?.();
      }}
      style={{ width: "100%", height: "100%" }}
    >
      <StudioEnvironment />
      <ambientLight intensity={0.55} />
      <hemisphereLight args={["#fff5e6", "#6b4b3d", 0.55]} />
      <directionalLight position={[4.5, 7.5, 5.5]} intensity={2.4} color="#fff2df" />
      <directionalLight position={[-5, 3.5, -3.5]} intensity={1.1} color="#ffd6b8" />
      <pointLight position={[0.5, 2.2, 4.8]} intensity={14} distance={14} decay={2} color="#ffe0cc" />
      <CakeModel config={config} />
      <ContactShadows
        key={`${config.tiers}-${config.size}`}
        position={[0, 0.002, 0]}
        opacity={0.42}
        scale={7.5}
        blur={2.3}
        far={3.8}
        resolution={512}
        frames={1}
        color="#2a1510"
      />
      <CameraRig
        baseRadius={baseRadius}
        targetY={targetY}
        autoRotate={autoRotate}
        command={command}
        interactive={interactive}
        enableZoom={enableZoom}
      />
    </Canvas>
  );
}
