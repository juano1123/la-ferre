// This component should be refactored anyway
import { cva } from "class-variance-authority";
import Link from "next/link";
import React, { ReactElement } from "react";

const button = cva(
  [
    "px-3.5",
    "py-2",
    "rounded",
    "cursor-pointer",
    "transition-all",
    "mb-4",
    "inline",
    "h-[36px]",
    "leading-3"
  ],
  {
    variants: {
      intent: {
        primary: ["text-white", "bg-primary-100", "hover:bg-primary-200"],
        secondary: [
          "text-black",
          "bg-neutral-50",
          "hover:bg-neutral-200",
          "border-1",
          "border-neutral-400"
        ],
        destructive: ["text-white", "bg-error-200", "hover:bg-error-300"],
        success: ["text-white", "bg-success-200", "hover:bg-success-300"],
        ghost: ["text-black", "bg-neutral-25", "hover:bg-neutral-50"],
        link: [
          "bg-none",
          "text-primary-100",
          "hover:text-blue-300",
          "px-0",
          "py-0",
          "underline",
          "underline-offset-2"
        ]
      }
    },
    defaultVariants: {
      intent: "primary"
    }
  }
);

interface ButtonProps extends React.HTMLAttributes<HTMLButtonElement> {
  children?: ReactElement;
  href?: string;
  variant?:
    "primary" | "secondary" | "destructive" | "success" | "ghost" | "link";
  label: string;
  target?: "self" | "_blank";
}

export const Button = ({
  href,
  label,
  variant,
  children,
  target = undefined,
  ...props
}: ButtonProps) => {
  return (
    <>
      {href && (
        <Link href={href} passHref target={target}>
          <button className={button({ intent: variant })} {...props}>
            {label}
            {children}
          </button>
        </Link>
      )}

      {!href && (
        <button className={button({ intent: variant })} {...props}>
          {label}
          {children}
        </button>
      )}
    </>
  );
};

export default Button;
