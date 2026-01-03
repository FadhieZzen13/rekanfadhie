import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-display font-bold transition-all duration-150 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-5 [&_svg]:shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground border-[3px] border-foreground shadow-[4px_4px_0px_hsl(var(--foreground))] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_hsl(var(--foreground))] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_hsl(var(--foreground))]",
        secondary:
          "bg-background text-foreground border-[3px] border-foreground shadow-[4px_4px_0px_hsl(var(--hot-pink))] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_hsl(var(--hot-pink))] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_hsl(var(--hot-pink))]",
        outline:
          "bg-transparent text-foreground border-[3px] border-foreground hover:bg-primary hover:shadow-[4px_4px_0px_hsl(var(--foreground))] active:translate-x-[2px] active:translate-y-[2px]",
        ghost:
          "bg-transparent text-foreground hover:bg-muted border-[3px] border-transparent hover:border-foreground",
        destructive:
          "bg-destructive text-destructive-foreground border-[3px] border-foreground shadow-[4px_4px_0px_hsl(var(--foreground))] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_hsl(var(--foreground))]",
        link: "text-foreground underline-offset-4 hover:underline font-bold",
        hero:
          "bg-primary text-primary-foreground border-[3px] border-foreground shadow-[4px_4px_0px_hsl(var(--foreground))] hover:bg-background hover:translate-y-[-2px] hover:shadow-[8px_8px_0px_hsl(var(--lime))] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_hsl(var(--lime))]",
        "hero-secondary":
          "bg-background text-foreground border-[3px] border-foreground shadow-[4px_4px_0px_hsl(var(--hot-pink))] hover:bg-[hsl(var(--hot-pink))] hover:text-background hover:translate-y-[-2px] hover:shadow-[8px_8px_0px_hsl(var(--hot-pink))] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_hsl(var(--hot-pink))]",
        purple:
          "bg-[hsl(var(--electric-purple))] text-background border-[3px] border-foreground shadow-[4px_4px_0px_hsl(var(--electric-purple))] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_hsl(var(--electric-purple))] active:translate-x-[2px] active:translate-y-[2px]",
      },
      size: {
        default: "h-12 px-6 py-3 text-base rounded-lg",
        sm: "h-10 px-4 py-2 text-sm rounded-md",
        lg: "h-14 px-8 py-4 text-lg rounded-xl",
        xl: "h-16 px-10 py-5 text-xl rounded-xl",
        icon: "h-12 w-12 rounded-lg",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
