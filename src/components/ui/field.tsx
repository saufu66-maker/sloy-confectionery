import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type = "text", ...props }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        className={cn(
          "flex h-12 w-full rounded-2xl border border-cocoa/15 bg-paper/80 px-4 text-[15px] text-cocoa shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] transition-[border-color,box-shadow,background-color] placeholder:text-cocoa-mute/70 hover:border-cocoa/30 focus:border-berry focus:bg-white focus:outline-none focus:ring-4 focus:ring-berry/10 disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-[#b23a3a] aria-[invalid=true]:ring-[#b23a3a]/10",
          className,
        )}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, rows = 3, ...props }, ref) => {
  return (
    <textarea
      ref={ref}
      rows={rows}
      className={cn(
        "flex w-full resize-none rounded-2xl border border-cocoa/15 bg-paper/80 px-4 py-3 text-[15px] leading-relaxed text-cocoa transition-[border-color,box-shadow,background-color] placeholder:text-cocoa-mute/70 hover:border-cocoa/30 focus:border-berry focus:bg-white focus:outline-none focus:ring-4 focus:ring-berry/10 disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-[#b23a3a] aria-[invalid=true]:ring-[#b23a3a]/10",
        className,
      )}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export const Label = React.forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement>
>(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn("mb-2 block text-[13px] font-semibold tracking-[-0.01em] text-cocoa", className)}
    {...props}
  />
));
Label.displayName = "Label";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      "h-11 w-full appearance-none rounded-full border border-cocoa/15 bg-paper/80 bg-[length:14px] bg-[right_16px_center] bg-no-repeat pl-4 pr-9 text-sm font-medium text-cocoa transition-colors hover:border-cocoa/35 focus:border-berry focus:outline-none focus:ring-4 focus:ring-berry/10",
      className,
    )}
    style={{
      backgroundImage:
        "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%234b332c' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
    }}
    {...props}
  >
    {children}
  </select>
));
Select.displayName = "Select";
