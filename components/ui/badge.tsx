import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-[family-name:var(--font-display)] text-[11px] font-semibold uppercase tracking-[0.06em] transition-colors",
  {
    variants: {
      variant: {
        default:
          "border-[#fff4d8]/25 bg-[#160504]/80 text-[#fff4d8]",
        coral:
          "border-[#ef5530]/60 bg-[#ef5530] text-[#fff4d8]",
        cream:
          "border-[#fff4d8]/80 bg-[#fff4d8] text-[#160504] font-semibold",
        burgundy:
          "border-[#731e17] bg-[#731e17] text-[#fff4d8]",
        peach:
          "border-[#e5a97c]/60 bg-[#e5a97c] text-[#160504] font-semibold",
        outlineDark:
          "border-[#160504]/30 bg-transparent text-[#160504]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant, className }))} {...props} />;
}
