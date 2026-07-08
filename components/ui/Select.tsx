import * as React from "react";
import { cn } from "@/lib/utils";

export function Select({
  className,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "h-10 rounded-md border border-white/10 bg-zinc-950 px-3 text-sm text-white outline-none ring-cyan-400/40 focus:ring-2",
        className,
      )}
      {...props}
    />
  );
}
