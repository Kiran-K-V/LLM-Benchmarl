"use client";

import { TrendingUp, TrendingDown, ArrowLeftRight } from "lucide-react";

interface VerdictStampProps {
  verdict: "IMPROVED" | "REGRESSED" | "MIXED";
}

const verdictConfig: Record<
  string,
  { color: string; glow: string; bg: string; border: string; Icon: any; desc: string }
> = {
  IMPROVED: {
    color: "text-accent-green",
    glow: "shadow-[0_0_30px_rgba(0,255,136,0.1)]",
    bg: "bg-accent-green/5",
    border: "border-accent-green/20",
    Icon: TrendingUp,
    desc: "Challenger outperforms baseline",
  },
  REGRESSED: {
    color: "text-accent-red",
    glow: "shadow-[0_0_30px_rgba(255,68,68,0.1)]",
    bg: "bg-accent-red/5",
    border: "border-accent-red/20",
    Icon: TrendingDown,
    desc: "Challenger underperforms baseline",
  },
  MIXED: {
    color: "text-accent-amber",
    glow: "shadow-[0_0_30px_rgba(255,170,0,0.1)]",
    bg: "bg-accent-amber/5",
    border: "border-accent-amber/20",
    Icon: ArrowLeftRight,
    desc: "Trade-offs across metrics",
  },
};

export default function VerdictStamp({ verdict }: VerdictStampProps) {
  const cfg = verdictConfig[verdict];
  const Icon = cfg.Icon;

  return (
    <div
      className={`animate-scale-in inline-flex items-center gap-3 rounded-lg px-5 py-3 border ${cfg.border} ${cfg.bg} ${cfg.glow}`}
    >
      <Icon className={`w-5 h-5 ${cfg.color}`} />
      <div>
        <div className={`text-lg font-bold uppercase tracking-widest ${cfg.color} leading-none`}>
          {verdict}
        </div>
        <div className="text-[10px] font-mono text-text-muted mt-0.5">
          {cfg.desc}
        </div>
      </div>
    </div>
  );
}
