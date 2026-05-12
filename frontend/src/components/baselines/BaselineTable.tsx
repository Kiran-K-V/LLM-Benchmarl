"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { formatMs, formatUsd, formatPercent, formatDate } from "@/lib/formatters";
import { Trash2, Play, PenLine, Check, X } from "lucide-react";

interface Baseline {
  id: string;
  model_id: string;
  model_name: string;
  baseline_note: string | null;
  created_at: string;
  results?: {
    average_latency_ms?: number;
    total_cost_usd?: number;
    total_tokens?: number;
    success_rate?: number;
  } | null;
}

interface BaselineTableProps {
  baselines: Baseline[];
  onDelete: (id: string) => void;
  onUpdateNote: (id: string, note: string) => void;
  onRunChallenger: (baseline: Baseline) => void;
}

export default function BaselineTable({
  baselines,
  onDelete,
  onUpdateNote,
  onRunChallenger,
}: BaselineTableProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editNote, setEditNote] = useState("");

  const startEdit = (b: Baseline) => {
    setEditingId(b.id);
    setEditNote(b.baseline_note || "");
  };

  const saveEdit = (id: string) => {
    onUpdateNote(id, editNote);
    setEditingId(null);
  };

  if (baselines.length === 0) {
    return (
      <div className="text-center py-16 text-text-secondary">
        No baselines set yet. Run an evaluation and mark it as baseline.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border-default">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-raised/50 border-b border-border-default">
            <th className="text-left px-4 py-3 font-mono text-[11px] uppercase tracking-wider text-text-secondary">
              Model
            </th>
            <th className="text-left px-4 py-3 font-mono text-[11px] uppercase tracking-wider text-text-secondary">
              Date
            </th>
            <th className="text-right px-4 py-3 font-mono text-[11px] uppercase tracking-wider text-text-secondary">
              Latency
            </th>
            <th className="text-right px-4 py-3 font-mono text-[11px] uppercase tracking-wider text-text-secondary">
              Cost
            </th>
            <th className="text-right px-4 py-3 font-mono text-[11px] uppercase tracking-wider text-text-secondary">
              Tokens
            </th>
            <th className="text-right px-4 py-3 font-mono text-[11px] uppercase tracking-wider text-text-secondary">
              Success
            </th>
            <th className="text-left px-4 py-3 font-mono text-[11px] uppercase tracking-wider text-text-secondary">
              Note
            </th>
            <th className="text-right px-4 py-3 font-mono text-[11px] uppercase tracking-wider text-text-secondary">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {baselines.map((b) => (
            <tr
              key={b.id}
              className="border-b border-border-default/50 hover:bg-raised/30 transition-colors"
            >
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-text-primary">{b.model_id}</span>
                  <Badge variant="baseline">baseline</Badge>
                </div>
              </td>
              <td className="px-4 py-3 font-mono text-xs text-text-secondary">
                {formatDate(b.created_at)}
              </td>
              <td className="px-4 py-3 text-right font-mono text-text-primary">
                {formatMs(b.results?.average_latency_ms)}
              </td>
              <td className="px-4 py-3 text-right font-mono text-text-primary">
                {formatUsd(b.results?.total_cost_usd)}
              </td>
              <td className="px-4 py-3 text-right font-mono text-text-primary">
                {b.results?.total_tokens ? b.results.total_tokens.toLocaleString() : "—"}
              </td>
              <td className="px-4 py-3 text-right font-mono text-text-primary">
                {formatPercent(b.results?.success_rate)}
              </td>
              <td className="px-4 py-3">
                {editingId === b.id ? (
                  <div className="flex items-center gap-1">
                    <input
                      value={editNote}
                      onChange={(e) => setEditNote(e.target.value)}
                      className="bg-inset border border-border-default rounded px-2 py-1 text-xs font-mono text-text-primary w-40 focus:outline-none focus:border-border-active"
                      autoFocus
                    />
                    <button
                      onClick={() => saveEdit(b.id)}
                      className="text-accent-green hover:text-accent-green/80 p-1"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="text-text-muted hover:text-text-secondary p-1"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => startEdit(b)}
                    className="flex items-center gap-1 text-xs text-text-secondary hover:text-text-primary transition-colors"
                  >
                    <PenLine className="w-3 h-3" />
                    {b.baseline_note || "Add note"}
                  </button>
                )}
              </td>
              <td className="px-4 py-3 text-right">
                <div className="flex items-center justify-end gap-1">
                  <Button variant="ghost" size="sm" onClick={() => onRunChallenger(b)}>
                    <Play className="w-3.5 h-3.5" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => onDelete(b.id)}>
                    <Trash2 className="w-3.5 h-3.5 text-accent-red" />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
