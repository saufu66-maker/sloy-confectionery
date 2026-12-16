import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className, tone = "light" }: { className?: string; tone?: "light" | "dark" }) {
  const base = tone === "light" ? "#241512" : "#fbf4e8";
  return (
    <svg viewBox="0 0 40 40" className={cn("size-9 shrink-0", className)} aria-hidden="true">
      <rect x="7" y="25" width="26" height="7" rx="3.5" fill={base} />
      <rect x="9" y="17" width="22" height="7" rx="3.5" fill="#A32C4E" />
      <rect x="12" y="9" width="16" height="7" rx="3.5" fill="#D5B06A" />
      <circle cx="20" cy="6.6" r="2" fill={base} />
    </svg>
  );
}

export function Logo({
  className,
  tone = "light",
  href = "/",
  withTagline = false,
}: {
  className?: string;
  tone?: "light" | "dark";
  href?: string | null;
  withTagline?: boolean;
}) {
  const content = (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark tone={tone} />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-[26px] leading-none tracking-[-0.02em]",
            tone === "light" ? "text-cocoa" : "text-paper",
          )}
        >
          слой
        </span>
        {withTagline && (
          <span
            className={cn(
              "mt-1 text-[9.5px] font-semibold uppercase tracking-[0.22em]",
              tone === "light" ? "text-cocoa-mute" : "text-paper/60",
            )}
          >
            кондитерская
          </span>
        )}
      </span>
    </span>
  );
  if (!href) return content;
  return (
    <Link href={href} aria-label="СЛОЙ — на главную" className="rounded-xl focus-visible:outline-2 focus-visible:outline-berry">
      {content}
    </Link>
  );
}
