"use client";

interface MetricCardProps {
  label: string;
  value: string;
  unit?: string;
  className?: string;
}

export default function MetricCard({
  label,
  value,
  unit,
  className = "",
}: MetricCardProps) {
  return (
    <div className={`bg-inset rounded-lg border border-border-default shadow-[inset_0_1px_3px_rgba(0,0,0,0.4)] p-4 transition-all duration-300 hover:border-border-hover hover:shadow-[inset_0_1px_3px_rgba(0,0,0,0.4),0_0_20px_rgba(0,255,136,0.03)] ${className}`}>
      <div className="text-[11px] font-mono uppercase tracking-wider text-text-secondary mb-2">
        {label}
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-[28px] font-mono font-bold text-text-primary leading-none">
          {value}
        </span>
        {unit && (
          <span className="text-xs font-mono text-text-secondary">{unit}</span>
        )}
      </div>
    </div>
  );
}
