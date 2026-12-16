"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;
export const DialogTitle = DialogPrimitive.Title;
export const DialogDescription = DialogPrimitive.Description;

export function DialogContent({
  className,
  children,
  title,
  description,
  side = "center",
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  title: string;
  description?: string;
  side?: "center" | "right";
}) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-cocoa/45 backdrop-blur-[3px] data-[state=closed]:animate-[fade-out_180ms_ease-in] data-[state=open]:animate-[fade-in_220ms_ease-out]" />
      <DialogPrimitive.Content
        className={cn(
          "fixed z-50 bg-cream text-cocoa shadow-[0_40px_100px_-30px_rgba(20,10,8,0.6)] focus:outline-none data-[state=closed]:animate-[fade-out_180ms_ease-in] data-[state=open]:animate-[fade-in_240ms_ease-out]",
          side === "center" &&
            "left-1/2 top-1/2 max-h-[88dvh] w-[calc(100vw-32px)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl p-6 md:p-8",
          side === "right" &&
            "right-0 top-0 flex h-dvh w-[86vw] max-w-sm flex-col overflow-y-auto p-6 data-[state=closed]:animate-[slide-out-right_220ms_ease-in] data-[state=open]:animate-[slide-in-right_300ms_cubic-bezier(0.22,1,0.36,1)]",
          className,
        )}
        {...props}
      >
        <DialogTitle className="sr-only">{title}</DialogTitle>
        {description ? <DialogDescription className="sr-only">{description}</DialogDescription> : null}
        {children}
        <DialogPrimitive.Close
          className="absolute right-4 top-4 grid size-9 place-items-center rounded-full border border-cocoa/10 bg-paper/80 text-cocoa transition-colors hover:bg-paper focus-visible:outline-2 focus-visible:outline-berry"
          aria-label="Закрыть"
        >
          <X className="size-[18px]" />
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}
