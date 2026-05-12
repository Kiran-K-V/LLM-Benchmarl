"use client";

interface ModelCardProps {
  model: {
    id: string;
    created: number;
    provider: string;
  };
  lastRunDate?: string | null;
  selected: boolean;
  onClick: () => void;
}

export default function ModelCard({
  model,
  lastRunDate,
  selected,
  onClick,
}: ModelCardProps) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left rounded-lg border px-3 py-2.5 transition-all duration-200 group ${
        selected
          ? "border-accent-green/30 bg-raised border-l-[3px] border-l-accent-green shadow-[0_0_20px_rgba(0,255,136,0.05)]"
          : "border-border-default bg-surface hover:border-border-hover hover:bg-raised/50 hover:shadow-sm"
      }`}
    >
      <div className="text-sm font-medium text-text-primary group-hover:text-white transition-colors truncate">
        {model.id}
      </div>
      {lastRunDate && (
        <div className="text-[10px] font-mono text-text-muted mt-1">
          Last run: {new Date(lastRunDate).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
        </div>
      )}
    </button>
  );
}
