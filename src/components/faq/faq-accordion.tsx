"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { FaqItem } from "@/lib/content";

export function FaqAccordion({
  items,
  defaultOpen,
}: {
  items: FaqItem[];
  defaultOpen?: string;
}) {
  return (
    <Accordion type="single" collapsible defaultValue={defaultOpen} className="w-full">
      {items.map((item) => (
        <AccordionItem key={item.id} value={item.id}>
          <AccordionTrigger>{item.question}</AccordionTrigger>
          <AccordionContent>{item.answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

export function FaqLink() {
  return (
    <Link
      href="/faq"
      className="group inline-flex items-center gap-2 text-sm font-semibold text-berry transition-colors hover:text-berry-dark"
    >
      Все вопросы и ответы
      <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </Link>
  );
}
