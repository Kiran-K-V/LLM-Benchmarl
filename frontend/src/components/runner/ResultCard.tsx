"use client";

import MetricCard from "@/components/ui/MetricCard";
import Button from "@/components/ui/Button";
import { formatMs, formatUsd } from "@/lib/formatters";
import { ExternalLink, GitCompare } from "lucide-react";

interface ResultCardProps {
  results: {
    total_items?: number;
    passed_items?: number;
    failed_items?: number;
    total_cost_usd?: number;
    average_latency_ms?: number;
    total_tokens?: number;
  };
  netraRedirectUrl?: string;
  onCompare?: () => void;
  evaluatorResults?: any[];
}

export default function ResultCard({
  results,
  netraRedirectUrl,
  onCompare,
}: ResultCardProps) {
  return (
    <div className="animate-fade-in rounded-xl border border-border-default bg-surface p-5 mt-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-text-primary">
          Evaluation Results
        </h3>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-4">
        <MetricCard
          label="Latency"
          value={formatMs(results.average_latency_ms)}
          className="animate-fade-in stagger-1"
        />
        <MetricCard
          label="Cost"
          value={formatUsd(results.total_cost_usd)}
          className="animate-fade-in stagger-2"
        />
        <MetricCard
          label="Token Usage"
          value={results.total_tokens ? results.total_tokens.toLocaleString() : "—"}
          unit={results.total_tokens ? "tokens" : ""}
          className="animate-fade-in stagger-3"
        />
      </div>

      <div className="flex items-center gap-3 mt-4 pt-4 border-t border-border-default">
        {netraRedirectUrl && (
          <a href={netraRedirectUrl} target="_blank" rel="noopener noreferrer">
            <Button variant="primary" size="sm">
              <ExternalLink className="w-3.5 h-3.5" />
              View in Netra
            </Button>
          </a>
        )}
        {onCompare && (
          <Button variant="primary" size="sm" onClick={onCompare}>
            <GitCompare className="w-3.5 h-3.5" />
            Compare
          </Button>
        )}
      </div>
    </div>
  );
}
