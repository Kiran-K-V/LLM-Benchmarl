"use client";

import { formatMs, formatUsd } from "@/lib/formatters";

interface EvalResult {
  evaluator_name: string;
  score: boolean;
  is_passed: boolean;
  reason: string;
}

interface EvaluatorTableProps {
  baselineEvals: EvalResult[];
  challengerEvals: EvalResult[];
}

function extractActual(reason: string): number | null {
  const match = reason.match(/Actual (?:cost|latency|tokens)\s+([\d.]+)/i);
  return match ? parseFloat(match[1]) : null;
}

function formatByName(name: string, val: number): string {
  if (name === "Cost") return formatUsd(val);
  if (name === "Latency") return formatMs(val);
  if (name === "Token Usage") return val.toLocaleString();
  return val.toString();
}

export default function EvaluatorTable({
  baselineEvals,
  challengerEvals,
}: EvaluatorTableProps) {
  const allNames = [
    ...new Set([
      ...baselineEvals.map((e) => e.evaluator_name),
      ...challengerEvals.map((e) => e.evaluator_name),
    ]),
  ];

  return (
    <div className="animate-fade-in overflow-x-auto rounded-xl border border-border-default mt-6">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-raised/50 border-b border-border-default">
            <th className="text-left px-5 py-3 font-mono text-[11px] uppercase tracking-wider text-text-secondary">
              Metric
            </th>
            <th className="text-right px-5 py-3 font-mono text-[11px] uppercase tracking-wider text-[#4488ff]">
              Baseline
            </th>
            <th className="text-right px-5 py-3 font-mono text-[11px] uppercase tracking-wider text-[#00ff88]">
              Challenger
            </th>
            <th className="text-right px-5 py-3 font-mono text-[11px] uppercase tracking-wider text-text-secondary">
              Diff
            </th>
          </tr>
        </thead>
        <tbody>
          {allNames.map((name) => {
            const bEval = baselineEvals.find((e) => e.evaluator_name === name);
            const cEval = challengerEvals.find((e) => e.evaluator_name === name);

            const bVal = bEval ? extractActual(bEval.reason) : null;
            const cVal = cEval ? extractActual(cEval.reason) : null;

            let diffLabel = "—";
            let diffColor = "text-text-muted";
            if (bVal != null && cVal != null && bVal > 0) {
              const pct = ((bVal - cVal) / bVal) * 100;
              if (cVal < bVal) {
                diffLabel = `${Math.abs(pct).toFixed(0)}% lower`;
                diffColor = "text-accent-green";
              } else if (cVal > bVal) {
                diffLabel = `${Math.abs(pct).toFixed(0)}% higher`;
                diffColor = "text-accent-red";
              } else {
                diffLabel = "Same";
              }
            }

            return (
              <tr
                key={name}
                className="border-b border-border-default/50 hover:bg-raised/30 transition-colors"
              >
                <td className="px-5 py-3.5 font-mono text-text-primary text-xs">
                  {name}
                </td>
                <td className="px-5 py-3.5 text-right font-mono text-text-secondary text-xs">
                  {bVal != null ? formatByName(name, bVal) : "—"}
                </td>
                <td className="px-5 py-3.5 text-right font-mono text-text-primary text-xs font-semibold">
                  {cVal != null ? formatByName(name, cVal) : "—"}
                </td>
                <td className={`px-5 py-3.5 text-right font-mono text-xs ${diffColor}`}>
                  {diffLabel}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
