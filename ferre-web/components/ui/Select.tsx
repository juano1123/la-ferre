import { classNames } from "@/utils/classNames";
import { forwardRef, SelectHTMLAttributes } from "react";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean;
}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, invalid, children, ...props }, ref) => (
    <select
      ref={ref}
      className={classNames(
        "input-base cursor-pointer appearance-none bg-[length:14px] bg-[right_12px_center] bg-no-repeat pr-9",
        invalid && "input-error",
        className
      )}
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%235C5C56' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E\")"
      }}
      aria-invalid={invalid || undefined}
      {...props}
    >
      {children}
    </select>
  )
);

Select.displayName = "Select";

export default Select;
