"use client";

import { useEffect } from "react";
import { Toaster } from "sonner";
import { useConstructorStore } from "@/store/constructor-store";
import { useOrdersStore } from "@/store/orders-store";

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Отложенная гидратация persisted-хранилищ, чтобы SSR и первый клиентский рендер совпадали.
    void useConstructorStore.persist.rehydrate();
    void useOrdersStore.persist.rehydrate();
  }, []);

  return (
    <>
      {children}
      <Toaster
        position="top-center"
        duration={3200}
        toastOptions={{
          style: {
            background: "#241512",
            color: "#fbf4e8",
            border: "1px solid rgba(213, 176, 106, 0.28)",
            borderRadius: "18px",
            padding: "12px 16px",
            fontFamily: "var(--font-sans)",
            fontSize: "14px",
            boxShadow: "0 22px 50px -20px rgba(20, 10, 8, 0.55)",
          },
          className: "sloy-toast",
        }}
      />
    </>
  );
}
