import type { Metadata } from "next";
import { CheckoutClient } from "@/components/checkout/checkout-client";

export const metadata: Metadata = {
  title: "Оформление заказа",
  description:
    "Оформите собранный торт СЛОЙ: выберите дату, время доставки или самовывоза, оставьте контакты и способ оплаты. Демо-оплата без списания средств.",
  alternates: { canonical: "/checkout" },
  robots: { index: false, follow: true },
};

export default function CheckoutPage() {
  return <CheckoutClient />;
}
