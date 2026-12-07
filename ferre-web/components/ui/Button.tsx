import { classNames } from "@/utils/classNames";
import { cva, VariantProps } from "class-variance-authority";
import Link from "next/link";
import { ButtonHTMLAttributes, ReactNode } from "react";
import Spinner from "./Spinner";

export const buttonStyles = cva(
  [
    "inline-flex items-center justify-center gap-2 border text-[12px] font-semibold uppercase tracking-[0.12em] transition-all duration-150",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-900 focus-visible:ring-offset-2",
    "disabled:pointer-events-none disabled:opacity-40"
  ],
  {
    variants: {
      variant: {
        primary:
          "border-ink-900 bg-ink-900 text-white hover:bg-white hover:text-ink-900",
        secondary:
          "border-ink-300 bg-white text-ink-900 hover:border-ink-900 hover:bg-ink-50",
        ghost:
          "border-transparent bg-transparent text-ink-600 hover:border-ink-200 hover:bg-ink-50 hover:text-ink-900",
        danger:
          "border-error-200 bg-white text-error-200 hover:bg-error-200 hover:text-white",
        inverse:
          "border-white bg-white text-ink-900 hover:border-ink-300 hover:bg-ink-100"
      },
      size: {
        sm: "h-8 px-3",
        md: "h-10 px-4",
        lg: "h-12 px-6"
      }
    },
    defaultVariants: {
      variant: "primary",
      size: "md"
    }
  }
);

interface ButtonProps
  extends
    ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonStyles> {
  loading?: boolean;
  icon?: ReactNode;
}

export function Button({
  children,
  className,
  variant,
  size,
  loading = false,
  icon,
  disabled,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={classNames(buttonStyles({ variant, size }), className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Spinner /> : icon}
      {children}
    </button>
  );
}

interface ButtonLinkProps {
  href: string;
  children: ReactNode;
  variant?: VariantProps<typeof buttonStyles>["variant"];
  size?: VariantProps<typeof buttonStyles>["size"];
  className?: string;
  icon?: ReactNode;
  target?: "_blank" | "_self";
}

export function ButtonLink({
  href,
  children,
  variant,
  size,
  className,
  icon,
  target
}: ButtonLinkProps) {
  const external = target === "_blank";
  return (
    <Link
      href={href}
      className={classNames(buttonStyles({ variant, size }), className)}
      target={target}
      rel={external ? "noreferrer" : undefined}
    >
      {icon}
      {children}
    </Link>
  );
}

export default Button;
