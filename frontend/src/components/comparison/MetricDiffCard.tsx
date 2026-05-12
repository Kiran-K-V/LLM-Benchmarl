"use client";

import { TrendingDown, TrendingUp, Minus } from "lucide-react";

interface MetricDiffCardProps {
  metric: string;
  baselineValue: string;
  challengerValue: string;
  label: string;
  direction: "better" | "worse" | "same";
  className?: string;
}

const dirConfig = {
  better: {
    pill: "text-accent-green bg-accent-green/10 border-accent-green/20",
    accent: "border-l-accent-green",
    Icon: TrendingDown,
  },
  worse: {
    pill: "text-accent-red bg-accent-red/10 border-accent-red/20",
    accent: "border-l-accent-red",
    Icon: TrendingUp,
  },
  same: {
    pill: "text-text-muted bg-surface border-border-default",
    accent: "border-l-border-default",
    Icon: Minus,
  },
};

export default function MetricDiffCard({
  metric,
  baselineValue,
  challengerValue,
  label,
  direction,
  className = "",
}: MetricDiffCardProps) {
  const cfg = dirConfig[direction];
  const Icon = cfg.Icon;

  return (
    <div
      className={`bg-inset rounded-lg border border-border-default border-l-2 ${cfg.accent} shadow-[inset_0_1px_3px_rgba(0,0,0,0.4)] p-4 flex flex-col transition-all duration-300 hover:border-border-hover ${className}`}
    >
      <div className="text-[11px] font-mono uppercase tracking-wider text-text-secondary mb-3">
        {metric}
      </div>

      <div className="flex-1 flex flex-col justify-center mb-3">
        <div className="text-[10px] font-mono text-text-muted mb-0.5">
          Challenger
        </div>
        <div className="text-xl font-mono font-bold text-text-primary leading-none mb-1.5">
          {challengerValue}
        </div>
        <div className="text-[10px] font-mono text-text-muted">
          Baseline: {baselineValue}
        </div>
      </div>

      <span
        className={`inline-flex items-center gap-1 w-fit px-2 py-0.5 rounded text-[11px] font-mono border ${cfg.pill}`}
      >
        <Icon className="w-3 h-3" />
        {label}
      </span>
    </div>
  );
}
