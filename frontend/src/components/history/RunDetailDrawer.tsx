"use client";

import Badge from "@/components/ui/Badge";
import MetricCard from "@/components/ui/MetricCard";
import Button from "@/components/ui/Button";
import { formatMs, formatUsd, formatDate } from "@/lib/formatters";
import { X, ExternalLink } from "lucide-react";

interface RunDetailDrawerProps {
  run: any;
  onClose: () => void;
}

export default function RunDetailDrawer({ run, onClose }: RunDetailDrawerProps) {
  if (!run) return null;

  const results = run.results || {};

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="animate-slide-in relative w-full max-w-lg bg-surface border-l border-border-default h-full overflow-y-auto">
        <div className="sticky top-0 bg-surface/95 backdrop-blur-sm border-b border-border-default p-4 flex items-center justify-between z-10">
          <div>
            <h2 className="text-sm font-semibold text-text-primary">
              Run Detail
            </h2>
            <p className="text-xs font-mono text-text-secondary mt-0.5">
              {run.model_id}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-text-muted hover:text-text-secondary p-1 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge
              variant={
                run.status === "completed"
                  ? "completed"
                  : run.status === "failed"
                  ? "failed"
                  : "pending"
              }
            >
              {run.status}
            </Badge>
            <span className="text-xs font-mono text-text-muted">
              {formatDate(run.created_at)}
            </span>
          </div>

          <div className="text-xs font-mono text-text-muted break-all">
            ID: {run.id}
          </div>

          {run.status === "completed" && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <MetricCard
                  label="Latency"
                  value={formatMs(results.average_latency_ms)}
                />
                <MetricCard
                  label="Cost"
                  value={formatUsd(results.total_cost_usd)}
                />
                <MetricCard
                  label="Token Usage"
                  value={results.total_tokens ? results.total_tokens.toLocaleString() : "—"}
                  unit={results.total_tokens ? "tokens" : ""}
                />
              </div>

              {run.netra_redirect_url && (
                <a
                  href={run.netra_redirect_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="primary" size="sm" className="w-full">
                    <ExternalLink className="w-3.5 h-3.5" />
                    View in Netra
                  </Button>
                </a>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
