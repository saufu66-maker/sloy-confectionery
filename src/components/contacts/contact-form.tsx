"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, CheckCircle2, LoaderCircle, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/field";

const schema = z.object({
  name: z.string().trim().min(2, "Как к вам обращаться? Минимум 2 символа"),
  contact: z
    .string()
    .trim()
    .min(5, "Оставьте телефон, e-mail или ник в Telegram — чтобы мы могли ответить"),
  message: z
    .string()
    .trim()
    .min(10, "Расскажите чуть подробнее — минимум 10 символов")
    .max(1000, "Не больше 1000 символов"),
});

type Values = z.infer<typeof schema>;

export function ContactForm() {
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: { name: "", contact: "", message: "" },
  });

  const onSubmit = async (values: Values) => {
    await new Promise((resolve) => window.setTimeout(resolve, 750));
    setSent(true);
    reset();
    toast.success("Сообщение принято", {
      description: `Спасибо, ${values.name.trim()}! В демо-режиме сообщение никуда не отправляется — для срочного вопроса позвоните нам.`,
    });
  };

  return (
    <div className="rounded-[30px] border border-cocoa/10 bg-paper p-5 shadow-card sm:p-7">
      {sent && (
        <div className="mb-5 flex items-start gap-3 rounded-2xl border border-[#c9dfc9] bg-[#eef6ec] px-4 py-3 text-[13px] leading-relaxed text-[#35573a]">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          <p>
            Сообщение сохранено в демо-режиме. В реальной кондитерской мы отвечаем в течение
            15 минут в рабочее время — а пока можете написать нам в Telegram или позвонить.
          </p>
        </div>
      )}

      <form noValidate onSubmit={handleSubmit(onSubmit)} className="grid gap-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <Label htmlFor="contact-name">Ваше имя</Label>
            <Input
              id="contact-name"
              autoComplete="name"
              placeholder="Анна"
              aria-invalid={Boolean(errors.name)}
              {...register("name")}
            />
            {errors.name && (
              <p role="alert" className="mt-1.5 flex items-start gap-1.5 text-[12.5px] font-medium text-[#a4353b]">
                <AlertCircle className="mt-px size-3.5 shrink-0" />
                {errors.name.message}
              </p>
            )}
          </div>
          <div>
            <Label htmlFor="contact-channel">Телефон, e-mail или Telegram</Label>
            <Input
              id="contact-channel"
              placeholder="+7 (999) 123-45-67 или @nickname"
              aria-invalid={Boolean(errors.contact)}
              {...register("contact")}
            />
            {errors.contact && (
              <p role="alert" className="mt-1.5 flex items-start gap-1.5 text-[12.5px] font-medium text-[#a4353b]">
                <AlertCircle className="mt-px size-3.5 shrink-0" />
                {errors.contact.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <Label htmlFor="contact-message">Сообщение</Label>
            <span className="mb-2 text-[12px] text-cocoa-mute">до 1000 символов</span>
          </div>
          <Textarea
            id="contact-message"
            rows={5}
            maxLength={1000}
            placeholder="Расскажите о празднике, дате и количестве гостей — или пришлите ссылку на референс. Можно спросить про аллергии и нестандартный дизайн."
            aria-invalid={Boolean(errors.message)}
            {...register("message")}
          />
          {errors.message && (
            <p role="alert" className="mt-1.5 flex items-start gap-1.5 text-[12.5px] font-medium text-[#a4353b]">
              <AlertCircle className="mt-px size-3.5 shrink-0" />
              {errors.message.message}
            </p>
          )}
        </div>

        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <p className="text-[12px] leading-relaxed text-cocoa-mute">
            Нажимая кнопку, вы соглашаетесь с политикой обработки персональных данных.
            Это демо-форма: сообщение не отправляется.
          </p>
          <Button type="submit" size="lg" disabled={isSubmitting} className="h-13 shrink-0 px-7">
            {isSubmitting ? (
              <>
                <LoaderCircle className="size-4 animate-spin" />
                Отправляем…
              </>
            ) : (
              <>
                <Send className="size-4" />
                Отправить сообщение
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
