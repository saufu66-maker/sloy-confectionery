import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface OptionCardProps {
  selected: boolean;
  onClick: () => void;
  title: string;
  description?: string;
  priceLabel?: string;
  priceMuted?: boolean;
  swatch?: string;
  swatchClassName?: string;
  icon?: ReactNode;
  iconTone?: string;
  badge?: string;
  note?: string;
  unavailable?: boolean;
  dimmed?: boolean;
  role?: "radio" | "checkbox";
  className?: string;
}

export function OptionCard({
  selected,
  onClick,
  title,
  description,
  priceLabel,
  priceMuted,
  swatch,
  swatchClassName,
  icon,
  iconTone = "bg-sand text-berry",
  badge,
  note,
  unavailable,
  dimmed,
  role = "radio",
  className,
}: OptionCardProps) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={selected}
      aria-disabled={unavailable || dimmed}
      onClick={onClick}
      className={cn(
        "group relative flex h-full w-full flex-col rounded-[22px] border bg-paper/70 p-4 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-berry sm:p-5",
        selected
          ? "border-berry bg-[#fdf6f3] shadow-[0_16px_34px_-24px_rgba(163,44,78,0.7)] ring-1 ring-berry/60"
          : "border-cocoa/12 hover:-translate-y-0.5 hover:border-cocoa/30 hover:bg-paper hover:shadow-soft",
        (unavailable || dimmed) && !selected && "opacity-55",
        className,
      )}
    >
      {/* индикатор выбора */}
      <span
        aria-hidden="true"
        className={cn(
          "absolute right-3.5 top-3.5 grid size-6 place-items-center rounded-full border transition-all duration-200",
          selected
            ? "border-berry bg-berry text-paper"
            : "border-cocoa/20 bg-paper text-transparent group-hover:border-cocoa/40",
        )}
      >
        <Check className="size-3.5" strokeWidth={2.6} />
      </span>

      <div className="flex items-start gap-3.5 pr-8">
        {swatch ? (
          <span
            aria-hidden="true"
            className={cn(
              "mt-0.5 size-11 shrink-0 rounded-full shadow-[inset_0_-6px_12px_rgba(36,21,18,0.16),inset_0_4px_8px_rgba(255,255,255,0.35)] ring-1 ring-cocoa/10 transition-transform duration-300 group-hover:scale-105",
              swatchClassName,
            )}
            style={{ background: swatch }}
          />
        ) : icon ? (
          <span
            aria-hidden="true"
            className={cn(
              "mt-0.5 grid size-11 shrink-0 place-items-center rounded-2xl transition-transform duration-300 group-hover:scale-105",
              iconTone,
            )}
          >
            {icon}
          </span>
        ) : null}
        <div className="min-w-0">
          <h3 className="font-semibold leading-snug tracking-[-0.01em] text-cocoa">{title}</h3>
          {badge && (
            <span className="mt-1.5 inline-flex items-center rounded-full bg-gold/25 px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#7a5a24]">
              {badge}
            </span>
          )}
        </div>
      </div>

      {description && (
        <p className="mt-3 text-[13px] leading-relaxed text-cocoa-soft">{description}</p>
      )}

      {note && (
        <p className="mt-2 rounded-lg bg-[#f7ead8] px-2.5 py-1.5 text-[11.5px] font-medium leading-snug text-[#7a5a24]">
          {note}
        </p>
      )}

      {(priceLabel || unavailable) && (
        <div className="mt-auto flex items-center justify-between gap-3 pt-3.5">
          <span
            className={cn(
              "text-[13px] font-semibold",
              unavailable
                ? "text-cocoa-mute"
                : selected
                  ? "text-berry"
                  : priceMuted
                    ? "text-cocoa-mute"
                    : "text-cocoa",
            )}
          >
            {unavailable ? "Временно нет в наличии" : priceLabel}
          </span>
          {selected && !unavailable && (
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-berry/70">
              Выбрано
            </span>
          )}
        </div>
      )}
    </button>
  );
}

export function StepHeading({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-6">
      {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
      <h2 className="font-display text-[26px] leading-[1.12] tracking-[-0.015em] text-cocoa sm:text-[32px]">
        {title}
      </h2>
      {subtitle && <p className="mt-2.5 max-w-2xl text-[14px] leading-relaxed text-cocoa-soft">{subtitle}</p>}
    </div>
  );
}
