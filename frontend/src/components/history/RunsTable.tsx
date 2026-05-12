"use client";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { formatMs, formatUsd, formatDate } from "@/lib/formatters";
import { ExternalLink } from "lucide-react";

interface Run {
  id: string;
  model_id: string;
  model_name: string;
  status: string;
  netra_redirect_url?: string;
  created_at: string;
  results?: {
    average_latency_ms?: number;
    total_cost_usd?: number;
    total_tokens?: number;
  } | null;
}

interface RunsTableProps {
  runs: Run[];
  onViewDetail: (run: Run) => void;
}

export default function RunsTable({
  runs,
  onViewDetail,
}: RunsTableProps) {
  if (runs.length === 0) {
    return (
      <div className="text-center py-16 text-text-secondary">
        No evaluation runs yet. Go to Evaluate to start one.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border-default">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-raised/50 border-b border-border-default">
            {["Model", "Status", "Date", "Latency", "Cost", "Tokens", ""].map(
              (h) => (
                <th
                  key={h}
                  className={`px-4 py-3 font-mono text-[11px] uppercase tracking-wider text-text-secondary ${
                    ["Latency", "Cost", "Tokens", ""].includes(h)
                      ? "text-right"
                      : "text-left"
                  }`}
                >
                  {h}
                </th>
              )
            )}
          </tr>
        </thead>
        <tbody>
          {runs.map((run) => (
            <tr
              key={run.id}
              className="border-b border-border-default/50 hover:bg-raised/30 transition-colors cursor-pointer"
              onClick={() => onViewDetail(run)}
            >
              <td className="px-4 py-3">
                <span className="font-mono text-text-primary">{run.model_id}</span>
              </td>
              <td className="px-4 py-3">
                <Badge
                  variant={
                    run.status === "completed"
                      ? "completed"
                      : run.status === "running"
                      ? "evaluating"
                      : run.status === "failed"
                      ? "failed"
                      : "pending"
                  }
                >
                  {run.status}
                </Badge>
              </td>
              <td className="px-4 py-3 font-mono text-xs text-text-secondary">
                {formatDate(run.created_at)}
              </td>
              <td className="px-4 py-3 text-right font-mono text-text-primary">
                {formatMs(run.results?.average_latency_ms)}
              </td>
              <td className="px-4 py-3 text-right font-mono text-text-primary">
                {formatUsd(run.results?.total_cost_usd)}
              </td>
              <td className="px-4 py-3 text-right font-mono text-text-primary">
                {run.results?.total_tokens ? run.results.total_tokens.toLocaleString() : "—"}
              </td>
              <td className="px-4 py-3 text-right">
                <div
                  className="flex items-center justify-end gap-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  {run.netra_redirect_url && (
                    <a href={run.netra_redirect_url} target="_blank" rel="noopener noreferrer">
                      <Button variant="ghost" size="sm">
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Button>
                    </a>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
