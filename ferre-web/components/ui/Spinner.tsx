interface SpinnerProps {
  className?: string;
  size?: "sm" | "md";
}

export default function Spinner({ className = "", size = "sm" }: SpinnerProps) {
  const dimension = size === "sm" ? "h-4 w-4 border-2" : "h-6 w-6 border-2";
  return (
    <span
      aria-hidden="true"
      className={`inline-block animate-spin rounded-full border-current border-t-transparent ${dimension} ${className}`}
    />
  );
}
