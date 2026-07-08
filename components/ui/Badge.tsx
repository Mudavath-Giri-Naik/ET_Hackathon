import * as React from "react";
import { cn } from "@/lib/utils";

type BadgeTone = "green" | "yellow" | "red" | "blue" | "neutral";

const toneClass: Record<BadgeTone, string> = {
  green: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200",
  yellow: "border-amber-400/30 bg-amber-400/10 text-amber-200",
  red: "border-red-400/30 bg-red-400/10 text-red-200",
  blue: "border-cyan-400/30 bg-cyan-400/10 text-cyan-200",
  neutral: "border-white/15 bg-white/10 text-slate-200",
};

export function Badge({
  className,
  tone = "neutral",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold",
        toneClass[tone],
        className,
      )}
      {...props}
    />
  );
}
