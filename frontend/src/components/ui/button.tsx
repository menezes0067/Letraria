import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "../../lib/utils";

const buttonVariants = cva(
  "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-control font-sans font-semibold tracking-[0.015em] transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-paper active:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-action text-bone shadow-[inset_0_1px_0_rgb(255_255_255/0.16),0_1px_2px_rgb(33_29_24/0.18)] hover:bg-action-deep",
        secondary:
          "border border-line-strong bg-parchment text-ink shadow-inset-paper hover:border-gold/70 hover:bg-bone",
        outline:
          "border border-line-strong bg-transparent text-ink-soft hover:border-gold/60 hover:bg-paper-deep/60 hover:text-ink",
        ghost: "text-ink-soft hover:bg-paper-deep hover:text-ink",
        link: "font-semibold text-binding underline-offset-4 hover:underline",
        destructive:
          "bg-danger text-bone shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_1px_2px_rgb(33_29_24/0.18)] hover:brightness-110",
      },
      size: {
        default: "h-11 rounded-control px-5 py-2 sm:h-10",
        sm: "h-11 gap-1.5 rounded-control px-3.5 text-sm sm:h-8",
        lg: "h-12 rounded-control px-7 text-base",
        icon: "size-11 rounded-control sm:size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
