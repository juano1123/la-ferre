import { classNames } from "@/utils/classNames";
import { forwardRef, TextareaHTMLAttributes } from "react";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, invalid, ...props }, ref) => (
    <textarea
      ref={ref}
      className={classNames(
        "min-h-[88px] w-full resize-y border border-ink-300 bg-white px-3 py-2 text-sm text-ink-900 placeholder:text-ink-400 focus:border-ink-900 focus:outline-none focus:ring-0",
        invalid && "input-error",
        className
      )}
      aria-invalid={invalid || undefined}
      {...props}
    />
  )
);

Textarea.displayName = "Textarea";

export default Textarea;
