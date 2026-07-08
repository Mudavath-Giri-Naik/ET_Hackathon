import * as React from "react";
import { cn } from "@/lib/utils";

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-10 w-full rounded-md border border-white/10 bg-black/20 px-3 text-sm text-white outline-none ring-cyan-400/40 placeholder:text-slate-500 focus:ring-2",
        className,
      )}
      {...props}
    />
  );
}
