"use client";

import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import {
  Info,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { CakeArt } from "@/components/cake/CakeArt";
import type { CakeConfig } from "@/lib/types";
import type { ViewerCommand, ViewerCommandType } from "@/components/cake/CakeScene";
import { cn } from "@/lib/utils";

const CakeScene = dynamic(() => import("@/components/cake/CakeScene"), { ssr: false });

class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl")),
    );
  } catch {
    return false;
  }
}

export interface CakeViewerProps {
  config: CakeConfig;
  variant?: "panel" | "hero";
  className?: string;
  autoRotateDefault?: boolean;
}

export function CakeViewer({
  config,
  variant = "panel",
  className,
  autoRotateDefault,
}: CakeViewerProps) {
  const isHero = variant === "hero";
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [autoRotate, setAutoRotate] = useState(autoRotateDefault ?? isHero);
  const [command, setCommand] = useState<ViewerCommand | null>(null);
  const nonceRef = useRef(0);

  useEffect(() => {
    if (supportsWebGL()) return;
    const handle = window.setTimeout(() => setFailed(true), 0);
    return () => window.clearTimeout(handle);
  }, []);

  const issue = useCallback((type: ViewerCommandType) => {
    nonceRef.current += 1;
    setCommand({ type, nonce: nonceRef.current });
  }, []);

  const handleReady = useCallback(() => setReady(true), []);
  const handleError = useCallback(() => setFailed(true), []);

  const fallback = (
    <div className="flex h-full w-full flex-col items-center justify-center px-6 pb-10 pt-8">
      <div className="w-[68%] max-w-[340px]">
        <CakeArt config={config} title="Иллюстрация торта" />
      </div>
      <p className="mt-4 flex items-center gap-2 text-center text-xs leading-relaxed text-cocoa-mute">
        <Info className="size-3.5 shrink-0" />
        3D-превью недоступно на этом устройстве — показана иллюстрация. Все параметры сохранены.
      </p>
    </div>
  );

  const showScene = !failed;

  return (
    <div className={cn("relative isolate h-full w-full overflow-hidden", className)}>
      {/* Фон сцены */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div
          className={cn(
            "absolute inset-0",
            isHero
              ? "bg-[radial-gradient(120%_90%_at_50%_18%,#fbf5ec_0%,#f3e4d4_46%,#e5cdb9_100%)]"
              : "bg-[radial-gradient(110%_85%_at_50%_15%,#fdf8f1_0%,#f4e8da_48%,#e7d2bf_100%)]",
          )}
        />
        <div className="absolute left-1/2 top-[46%] aspect-square w-[74%] max-w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/55" />
        <div className="absolute left-1/2 top-[46%] aspect-square w-[56%] max-w-[430px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-cocoa/[0.07]" />
        <div className="absolute left-1/2 top-[50%] aspect-square w-[68%] max-w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.75)_0%,rgba(255,255,255,0)_68%)]" />
      </div>

      {/* Сцена */}
      <div
        className={cn(
          "absolute inset-0 transition-opacity duration-700",
          ready && showScene ? "opacity-100" : "opacity-0",
          !showScene && "hidden",
          isHero && "pointer-events-none",
        )}
        aria-label="Интерактивное 3D-превью торта"
        role="img"
      >
        {showScene && (
          <SceneBoundary onError={handleError}>
            <CakeScene
              config={config}
              autoRotate={autoRotate}
              command={command}
              interactive={!isHero}
              enableZoom={!isHero}
              onReady={handleReady}
            />
          </SceneBoundary>
        )}
      </div>

      {/* Загрузка */}
      {showScene && !ready && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4">
          <div className="relative size-16">
            <div className="absolute inset-0 rounded-full border-2 border-cocoa/10" />
            <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-berry" />
            <div className="absolute inset-3 rounded-full bg-berry/10" />
          </div>
          <p className="text-[13px] font-medium text-cocoa-mute">Собираем 3D-превью…</p>
          <div className="w-40 overflow-hidden rounded-full">
            <div className="skeleton h-1.5 w-full rounded-full" />
          </div>
        </div>
      )}

      {failed && <div className="absolute inset-0 z-10">{fallback}</div>}

      {showScene && (
        <>
          {/* Статус и автоповорот — только в прямоугольном превью: в арочной обложке их срезают скругления */}
          {!isHero && (
            <div className="pointer-events-none absolute left-4 top-4 z-20 flex items-center gap-2 rounded-full border border-white/60 bg-white/55 px-3 py-1.5 text-[11.5px] font-semibold text-cocoa-soft shadow-sm backdrop-blur-md">
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  ready ? "animate-pulse bg-[#5c9b62]" : "bg-cocoa/30",
                )}
              />
              {ready ? "3D-превью · в реальном времени" : "Загрузка 3D"}
            </div>
          )}

          {!isHero && (
            <button
              type="button"
              onClick={() => setAutoRotate((value) => !value)}
              aria-pressed={autoRotate}
              className="absolute right-4 top-4 z-20 inline-flex h-9 items-center gap-2 rounded-full border border-white/60 bg-white/60 px-3 text-[12px] font-semibold text-cocoa shadow-sm backdrop-blur-md transition-colors hover:bg-white/85 active:scale-95"
              title={autoRotate ? "Остановить автоповорот" : "Включить автоповорот"}
            >
              {autoRotate ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
              <span className="hidden sm:inline">Автоповорот</span>
            </button>
          )}

          {/* Подсказка / управление */}
          {isHero ? (
            <div className="pointer-events-none absolute bottom-5 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/50 bg-white/50 px-4 py-2 text-[11.5px] font-medium text-cocoa-soft shadow-sm backdrop-blur-md">
              Торт обновляется вместе с вашим выбором
            </div>
          ) : (
            <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/65 bg-white/70 p-1.5 shadow-[0_16px_36px_-18px_rgba(36,21,18,0.5)] backdrop-blur-xl">
              <ControlButton label="Повернуть влево" onClick={() => issue("rotateLeft")}>
                <RotateCw className="size-[17px] -scale-x-100" />
              </ControlButton>
              <ControlButton label="Отдалить" onClick={() => issue("zoomOut")}>
                <ZoomOut className="size-[17px]" />
              </ControlButton>
              <ControlButton label="Приблизить" onClick={() => issue("zoomIn")}>
                <ZoomIn className="size-[17px]" />
              </ControlButton>
              <ControlButton label="Повернуть вправо" onClick={() => issue("rotateRight")}>
                <RotateCw className="size-[17px]" />
              </ControlButton>
              <span className="mx-0.5 h-6 w-px bg-cocoa/12" />
              <ControlButton label="Сбросить ракурс" onClick={() => issue("reset")}>
                <RotateCcw className="size-[17px]" />
              </ControlButton>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function ControlButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="grid size-10 place-items-center rounded-full text-cocoa-soft transition-all duration-150 hover:bg-cocoa/[0.07] hover:text-cocoa active:scale-90"
    >
      {children}
    </button>
  );
}
