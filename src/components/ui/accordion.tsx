"use client";

import * as React from "react";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export const Accordion = AccordionPrimitive.Root;

export function AccordionItem({
  className,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Item>) {
  return (
    <AccordionPrimitive.Item
      className={cn("border-b border-cocoa/10 last:border-b-0", className)}
      {...props}
    />
  );
}

export function AccordionTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        className={cn(
          "group flex flex-1 items-start justify-between gap-6 py-5 text-left font-display text-[17px] leading-snug text-cocoa transition-colors hover:text-berry md:text-xl [&[data-state=open]>span:last-child>svg]:rotate-45 [&[data-state=open]>span:last-child]:border-berry [&[data-state=open]>span:last-child]:bg-berry [&[data-state=open]>span:last-child]:text-paper",
          className,
        )}
        {...props}
      >
        <span className="pt-0.5">{children}</span>
        <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full border border-cocoa/15 bg-paper text-cocoa transition-all duration-300">
          <Plus className="size-4 transition-transform duration-300" strokeWidth={1.8} />
        </span>
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

export function AccordionContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content
      className="overflow-hidden data-[state=closed]:animate-[acc-up_220ms_ease-out] data-[state=open]:animate-[acc-down_260ms_ease-out]"
      {...props}
    >
      <div className={cn("max-w-3xl pb-6 pr-10 text-[15px] leading-relaxed text-cocoa-soft", className)}>
        {children}
      </div>
    </AccordionPrimitive.Content>
  );
}
