import { useId } from "react";
import { cn } from "@/lib/utils";

interface EcoCycleLogoProps {
  size?: "sm" | "md" | "lg";
  tone?: "auto" | "light";
  showWordmark?: boolean;
  className?: string;
}

export function EcoCycleMark({
  className = "h-9 w-9",
}: {
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const bgId = `ec-bg-${uid}`;
  const arcId = `ec-arc-${uid}`;

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0 drop-shadow-sm", className)}
    >
      <defs>
        <linearGradient
          id={bgId}
          x1="4"
          y1="2"
          x2="44"
          y2="46"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#0b5c3e" />
          <stop offset="0.58" stopColor="#0c6b47" />
          <stop offset="1" stopColor="#0f766e" />
        </linearGradient>
        <linearGradient
          id={arcId}
          x1="10"
          y1="10"
          x2="38"
          y2="38"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#a7f3d0" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="13" fill={`url(#${bgId})`} />
      <rect
        x="1"
        y="1"
        width="46"
        height="46"
        rx="12"
        stroke="#ffffff"
        strokeOpacity="0.16"
        strokeWidth="1"
      />
      <path
        d="M34.5 17.2A12.5 12.5 0 0 0 12.8 18.8"
        stroke={`url(#${arcId})`}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M13.5 30.8A12.5 12.5 0 0 0 35.2 29.2"
        stroke="#5eead4"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M31.6 18.2L35.4 17.7L34.7 13.8"
        stroke="#ffffff"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.4 29.8L12.6 30.3L13.3 34.2"
        stroke="#5eead4"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M24 16.5C28.8 17.8 31.2 22.6 28.5 27.6C26.5 31.2 21.8 32 18.7 29.8C17.4 25.1 19.3 19.4 24 16.5Z"
        fill="#f0fdf4"
      />
      <path
        d="M20.2 28.4C22.4 25.7 24.4 23.3 26.7 20.6"
        stroke="#0c6b47"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <circle cx="35.5" cy="11.5" r="2.7" fill="#f59e0b" />
    </svg>
  );
}

export function EcoCycleLogo({
  size = "md",
  tone = "auto",
  showWordmark = true,
  className,
}: EcoCycleLogoProps) {
  const iconSize =
    size === "lg" ? "h-12 w-12" : size === "sm" ? "h-8 w-8" : "h-9 w-9";
  const textSize =
    size === "lg"
      ? "text-2xl"
      : size === "sm"
        ? "text-[17px]"
        : "text-[19px]";

  const primaryInk =
    tone === "light" ? "text-white" : "text-[var(--foreground)]";
  const accentInk =
    tone === "light" ? "text-[#4ade80]" : "text-[var(--primary)]";

  return (
    <span className={cn("inline-flex shrink-0 items-center gap-2.5", className)}>
      <EcoCycleMark className={iconSize} />
      {showWordmark && (
        <span
          className={cn(
            "font-extrabold leading-none tracking-[-0.03em]",
            textSize,
            primaryInk
          )}
        >
          Eco
          <span
            className={cn(
              "font-serif-display font-normal italic tracking-[-0.01em]",
              accentInk
            )}
          >
            Cycle
          </span>
        </span>
      )}
    </span>
  );
}
