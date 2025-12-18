import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  label: string;
  value: string | ReactNode;
  helper?: string;
  trend?: {
    direction: "up" | "down";
    value: string;
  };
  icon?: ReactNode;
  className?: string;
}

export function MetricCard({ label, value, helper, trend, icon, className }: MetricCardProps) {
  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl border bg-card/60 p-5 shadow-sm transition hover:shadow-lg",
        "before:absolute before:inset-0 before:-z-10 before:bg-gradient-to-br before:from-primary/5 before:via-transparent before:to-primary/10 before:opacity-0 before:transition group-hover:before:opacity-100",
        className,
      )}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {label}
          </p>
          <div className="text-2xl font-semibold">{value}</div>
          {helper ? <p className="text-sm text-muted-foreground">{helper}</p> : null}
        </div>
        {icon ? (
          <div className="rounded-full bg-primary/10 p-3 text-primary shadow-inner">{icon}</div>
        ) : null}
      </div>
      {trend ? (
        <div
          className={cn(
            "mt-6 inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium",
            trend.direction === "up"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600"
              : "border-rose-500/30 bg-rose-500/10 text-rose-600",
          )}
        >
          <span
            className={cn(
              "inline-flex h-1.5 w-1.5 rounded-full",
              trend.direction === "up" ? "bg-emerald-500" : "bg-rose-500",
            )}
          />
          {trend.direction === "up" ? "Up" : "Down"} {trend.value}
        </div>
      ) : null}
    </div>
  );
}
