"use client";

import { formatDate } from "@/lib/formatters";

interface Run {
  id: string;
  model_id: string;
  created_at: string;
  is_baseline: boolean;
}

interface RunSelectorProps {
  label: string;
  runs: Run[];
  selectedId: string;
  onChange: (id: string) => void;
}

export default function RunSelector({
  label,
  runs,
  selectedId,
  onChange,
}: RunSelectorProps) {
  return (
    <div>
      <label className="block text-[11px] font-mono uppercase tracking-wider text-text-secondary mb-1.5">
        {label}
      </label>
      <select
        value={selectedId}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-inset border border-border-default rounded-lg px-3 py-2.5 text-sm font-mono text-text-primary focus:outline-none focus:border-border-active appearance-none cursor-pointer"
      >
        <option value="">Select a run...</option>
        {runs.map((run) => (
          <option key={run.id} value={run.id}>
            {run.model_id} — {formatDate(run.created_at)}
            {run.is_baseline ? " ★" : ""}
          </option>
        ))}
      </select>
    </div>
  );
}
