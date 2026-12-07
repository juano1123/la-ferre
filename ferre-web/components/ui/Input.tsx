import { classNames } from "@/utils/classNames";
import { forwardRef, InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, invalid, ...props }, ref) => (
    <input
      ref={ref}
      className={classNames("input-base", invalid && "input-error", className)}
      aria-invalid={invalid || undefined}
      {...props}
    />
  )
);

Input.displayName = "Input";

export default Input;
