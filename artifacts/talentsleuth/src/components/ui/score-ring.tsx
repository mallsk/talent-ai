import { cn } from "@/lib/utils";

export function ScoreRing({ score, className, size = 96 }: { score: number; className?: string; size?: number }) {
  const percentage = Math.max(0, Math.min(100, score));
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  let colorClass = "text-primary";
  if (percentage < 50) colorClass = "text-destructive";
  else if (percentage < 75) colorClass = "text-amber-500";
  else if (percentage >= 90) colorClass = "text-emerald-400";

  const fontSize = size >= 80 ? "text-2xl" : size >= 56 ? "text-lg" : "text-sm";

  return (
    <div className={cn("relative inline-flex items-center justify-center shrink-0", className)} style={{ width: size, height: size }}>
      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
        <circle
          className="text-muted stroke-current"
          strokeWidth="8"
          cx="50"
          cy="50"
          r={radius}
          fill="transparent"
        />
        <circle
          className={cn("stroke-current transition-all duration-1000 ease-out", colorClass)}
          strokeWidth="8"
          strokeLinecap="round"
          cx="50"
          cy="50"
          r={radius}
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn("font-mono font-bold", fontSize)}>{Math.round(percentage)}</span>
      </div>
    </div>
  );
}
