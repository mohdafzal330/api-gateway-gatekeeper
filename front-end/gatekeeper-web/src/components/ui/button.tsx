import Link from "next/link";
import type { ComponentProps } from "react";

type Variant = "primary" | "secondary" | "ghost";

const base =
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all duration-200 " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400 " +
  "disabled:pointer-events-none disabled:opacity-60";

const variants: Record<Variant, string> = {
  primary:
    "bg-brand-500 text-white shadow-[0_8px_30px_-8px] shadow-brand-500/60 hover:bg-brand-400 hover:shadow-brand-400/70",
  secondary: "border border-contrast/10 bg-contrast/[0.04] text-fg-strong hover:border-contrast/20 hover:bg-contrast/[0.08]",
  ghost: "text-fg-soft hover:bg-contrast/[0.06] hover:text-fg",
};

const sizes = { md: "h-10 px-4", lg: "h-12 px-6 text-[15px]" };

type StyleProps = { variant?: Variant; size?: keyof typeof sizes };

export function buttonClass({ variant = "primary", size = "md" }: StyleProps = {}) {
  return `${base} ${variants[variant]} ${sizes[size]}`;
}

export function Button({ variant, size, className = "", ...props }: ComponentProps<"button"> & StyleProps) {
  return <button className={`${buttonClass({ variant, size })} ${className}`} {...props} />;
}

export function ButtonLink({ variant, size, className = "", ...props }: ComponentProps<typeof Link> & StyleProps) {
  return <Link className={`${buttonClass({ variant, size })} ${className}`} {...props} />;
}
