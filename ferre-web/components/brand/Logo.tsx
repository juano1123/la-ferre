import { classNames } from "@/utils/classNames";

interface LogoProps {
  size?: number;
  className?: string;
}

/**
 * The supplied logo has a solid black background, so it blends into the
 * black surfaces and reads as a black tile on light ones.
 */
export default function Logo({ size = 48, className }: LogoProps) {
  return (
    <span
      className={classNames(
        "inline-flex shrink-0 overflow-hidden bg-black",
        className
      )}
      style={{ width: size, height: size }}
    >
      {/* The logo is a fixed local asset used at small sizes; a plain img avoids
          a Next 14.1 / React 18.3 fetchPriority warning in development. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/images/laferre.png"
        alt="La Ferre"
        width={750}
        height={750}
        loading="eager"
        className="h-full w-full object-contain"
      />
    </span>
  );
}
