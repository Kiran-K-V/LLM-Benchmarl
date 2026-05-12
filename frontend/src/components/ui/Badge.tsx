"use client";

interface BadgeProps {
  variant: "baseline" | "evaluating" | "failed" | "completed" | "pending";
  children: React.ReactNode;
  className?: string;
}

const variantStyles: Record<string, string> = {
  baseline:
    "text-accent-green bg-[#0a2a1a] border-accent-green",
  evaluating:
    "text-accent-amber bg-[#2a1a00] border-accent-amber animate-pulse-border",
  failed:
    "text-accent-red bg-[#2a0a0a] border-accent-red",
  completed:
    "text-accent-green bg-[#0a2a1a] border-accent-green",
  pending:
    "text-text-secondary bg-surface border-border-default",
};

export default function Badge({ variant, children, className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono uppercase tracking-wider border ${variantStyles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
