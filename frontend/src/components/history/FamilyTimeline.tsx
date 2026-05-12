"use client";

import Badge from "@/components/ui/Badge";
import { formatMs, formatPercent, formatDate } from "@/lib/formatters";

interface Run {
  id: string;
  model_id: string;
  status: string;
  is_baseline: boolean;
  created_at: string;
  results?: {
    average_latency_ms?: number;
    success_rate?: number;
  } | null;
}

interface FamilyTimelineProps {
  runs: Run[];
}

function groupByFamily(runs: Run[]): Record<string, Run[]> {
  const groups: Record<string, Run[]> = {};
  for (const run of runs) {
    const parts = run.model_id.split("-");
    const family = parts.slice(0, 2).join("-");
    if (!groups[family]) groups[family] = [];
    groups[family].push(run);
  }
  return groups;
}

export default function FamilyTimeline({ runs }: FamilyTimelineProps) {
  const families = groupByFamily(runs);

  if (Object.keys(families).length === 0) return null;

  return (
    <div className="mt-6">
      <h3 className="text-xs font-mono uppercase tracking-wider text-text-secondary mb-3">
        Model Family Timeline
      </h3>
      <div className="space-y-4">
        {Object.entries(families).map(([family, familyRuns]) => (
          <div key={family} className="rounded-lg border border-border-default bg-surface p-4">
            <div className="text-sm font-mono font-medium text-text-primary mb-3">
              {family}
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              {familyRuns.map((run, i) => (
                <div key={run.id} className="flex items-center">
                  <div
                    className={`flex flex-col items-center px-3 py-2 rounded border min-w-[100px] ${
                      run.is_baseline
                        ? "border-accent-green/40 bg-[#0a2a1a]/30"
                        : "border-border-default bg-inset"
                    }`}
                  >
                    <span className="text-[10px] font-mono text-text-muted">
                      {formatDate(run.created_at).split(",")[0]}
                    </span>
                    <span className="text-xs font-mono text-text-primary mt-1">
                      {run.model_id.replace(family + "-", "").slice(0, 12) || run.model_id}
                    </span>
                    {run.results && (
                      <span className="text-[10px] font-mono text-text-secondary mt-1">
                        {formatMs(run.results.average_latency_ms)}
                      </span>
                    )}
                    {run.is_baseline && (
                      <Badge variant="baseline" className="mt-1 scale-75">
                        base
                      </Badge>
                    )}
                  </div>
                  {i < familyRuns.length - 1 && (
                    <div className="w-6 h-px bg-border-default mx-1" />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
