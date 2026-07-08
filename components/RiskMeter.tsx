import { cn } from "@/lib/utils";

export function RiskMeter({ score }: { score: number }) {
  const tone =
    score >= 70
      ? "from-red-500 to-red-300 text-red-100"
      : score >= 40
        ? "from-amber-500 to-amber-300 text-amber-100"
        : "from-emerald-500 to-emerald-300 text-emerald-100";

  return (
    <div className="space-y-3">
      <div className="flex items-end justify-between">
        <span className="text-sm font-medium text-slate-400">Risk score</span>
        <span className={cn("text-4xl font-bold", tone.split(" ").at(-1))}>
          {score}
        </span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-white/10">
        <div
          className={cn("h-full rounded-full bg-gradient-to-r", tone)}
          style={{ width: `${Math.max(0, Math.min(score, 100))}%` }}
        />
      </div>
      <div className="flex justify-between text-xs text-slate-500">
        <span>Safe</span>
        <span>Review</span>
        <span>Critical</span>
      </div>
    </div>
  );
}
