import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold tracking-[-0.01em] transition-[transform,background-color,color,border-color,box-shadow] duration-200 ease-out select-none disabled:pointer-events-none disabled:opacity-45 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-berry [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-berry text-paper shadow-[0_14px_30px_-14px_rgba(163,44,78,0.75)] hover:bg-berry-dark hover:shadow-[0_18px_34px_-14px_rgba(163,44,78,0.85)]",
        dark: "bg-cocoa text-paper shadow-[0_14px_30px_-16px_rgba(36,21,18,0.7)] hover:bg-[#3a2520]",
        outline:
          "border border-cocoa/20 bg-transparent text-cocoa hover:border-cocoa/45 hover:bg-cocoa/[0.04]",
        soft: "bg-sand/70 text-cocoa hover:bg-sand",
        light:
          "bg-paper text-cocoa shadow-[0_14px_30px_-18px_rgba(0,0,0,0.5)] hover:bg-white",
        gold: "bg-gold text-cocoa shadow-[0_14px_30px_-16px_rgba(213,176,106,0.8)] hover:bg-[#e0bd7b]",
        ghost: "text-cocoa hover:bg-cocoa/[0.06]",
        ghostLight: "text-paper/85 hover:bg-paper/10 hover:text-paper",
        destructive: "bg-[#9b2d35] text-paper hover:bg-[#81242b]",
      },
      size: {
        sm: "h-9 px-4 text-[13px] [&_svg]:size-4",
        md: "h-11 px-5 text-sm [&_svg]:size-4",
        lg: "h-13 px-7 text-[15px] [&_svg]:size-[18px]",
        icon: "size-10 p-0 [&_svg]:size-[18px]",
        iconSm: "size-8 p-0 [&_svg]:size-4",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, type, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        {...(asChild ? {} : { type: type ?? "button" })}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";
