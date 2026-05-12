"use client";

import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";

interface CompareChartsProps {
  baselineResults: {
    average_latency_ms?: number;
    total_cost_usd?: number;
    total_tokens?: number;
  };
  challengerResults: {
    average_latency_ms?: number;
    total_cost_usd?: number;
    total_tokens?: number;
  };
  baselineLabel: string;
  challengerLabel: string;
}

/**
 * Normalize two "lower is better" values to 0-100 scores where higher = better.
 *
 * Uses inverse proportional scoring: score = (1 / value) normalized.
 * The model with the lower raw value gets a higher score.
 * Both models get a minimum floor of 20 so neither disappears from the chart.
 */
function scoreLowerIsBetter(a: number, b: number): [number, number] {
  if (a <= 0 && b <= 0) return [50, 50];
  if (a <= 0) return [100, 20];
  if (b <= 0) return [20, 100];

  const invA = 1 / a;
  const invB = 1 / b;
  const maxInv = Math.max(invA, invB);

  const rawA = (invA / maxInv) * 80 + 20;
  const rawB = (invB / maxInv) * 80 + 20;

  return [Math.round(rawA), Math.round(rawB)];
}

function normalizeForRadar(
  b: CompareChartsProps["baselineResults"],
  c: CompareChartsProps["challengerResults"]
) {
  const [bSpeed, cSpeed] = scoreLowerIsBetter(
    b.average_latency_ms ?? 0,
    c.average_latency_ms ?? 0
  );
  const [bCost, cCost] = scoreLowerIsBetter(
    b.total_cost_usd ?? 0,
    c.total_cost_usd ?? 0
  );
  const [bTok, cTok] = scoreLowerIsBetter(
    b.total_tokens ?? 0,
    c.total_tokens ?? 0
  );

  return [
    { metric: "Speed", Baseline: bSpeed, Challenger: cSpeed },
    { metric: "Cost Efficiency", Baseline: bCost, Challenger: cCost },
    { metric: "Token Efficiency", Baseline: bTok, Challenger: cTok },
  ];
}

const RadarTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload) return null;
  return (
    <div className="bg-[#1a1a1a] border border-[#3a3a3a] rounded-lg px-3 py-2 text-xs font-mono shadow-2xl">
      <p className="text-[#e8e8e8] mb-1 font-semibold">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  );
};

export default function CompareCharts({
  baselineResults,
  challengerResults,
  baselineLabel,
  challengerLabel,
}: CompareChartsProps) {
  const radarData = normalizeForRadar(baselineResults, challengerResults);

  const metrics = [
    { name: "Latency", unit: "ms", b: baselineResults.average_latency_ms ?? 0, c: challengerResults.average_latency_ms ?? 0 },
    { name: "Cost", unit: "USD", b: baselineResults.total_cost_usd ?? 0, c: challengerResults.total_cost_usd ?? 0 },
    { name: "Tokens", unit: "", b: baselineResults.total_tokens ?? 0, c: challengerResults.total_tokens ?? 0 },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-6">
      {/* Radar Chart */}
      <div className="animate-fade-in rounded-xl border border-border-default bg-surface p-5">
        <h4 className="text-[11px] font-mono uppercase tracking-wider text-text-secondary mb-4">
          Performance Profile
        </h4>
        <ResponsiveContainer width="100%" height={300}>
          <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="72%">
            <PolarGrid stroke="#2a2a2a" strokeDasharray="3 3" />
            <PolarAngleAxis
              dataKey="metric"
              tick={{ fill: "#888", fontSize: 11, fontFamily: "monospace" }}
            />
            <PolarRadiusAxis
              angle={90}
              domain={[0, 100]}
              tick={false}
              axisLine={false}
            />
            <Radar
              name={baselineLabel}
              dataKey="Baseline"
              stroke="#4488ff"
              fill="#4488ff"
              fillOpacity={0.15}
              strokeWidth={2}
              dot={{ r: 4, fill: "#4488ff" }}
            />
            <Radar
              name={challengerLabel}
              dataKey="Challenger"
              stroke="#00ff88"
              fill="#00ff88"
              fillOpacity={0.1}
              strokeWidth={2}
              strokeDasharray="4 2"
              dot={{ r: 4, fill: "#00ff88" }}
            />
            <Tooltip content={<RadarTooltip />} />
            <Legend
              formatter={(value: string) => (
                <span className="text-[11px] font-mono text-[#888]">{value}</span>
              )}
            />
          </RadarChart>
        </ResponsiveContainer>
        <p className="text-[10px] font-mono text-text-muted text-center mt-1">
          Higher = better · Inverse-proportional scoring
        </p>
      </div>

      {/* Per-metric bar comparisons */}
      <div className="animate-fade-in stagger-2 rounded-xl border border-border-default bg-surface p-5">
        <h4 className="text-[11px] font-mono uppercase tracking-wider text-text-secondary mb-4">
          Head-to-Head
        </h4>
        <div className="space-y-5">
          {metrics.map((m) => {
            const max = Math.max(m.b, m.c) || 1;
            const bPct = (m.b / max) * 100;
            const cPct = (m.c / max) * 100;
            const bWins = m.b <= m.c;
            return (
              <div key={m.name}>
                <div className="flex items-center justify-between text-[11px] font-mono text-text-secondary mb-2">
                  <span>{m.name}</span>
                  <span className="text-text-muted">{m.unit}</span>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-[#4488ff] w-16 text-right truncate">
                      {m.name === "Cost" ? `$${m.b.toFixed(6)}` : m.b.toLocaleString()}
                    </span>
                    <div className="flex-1 h-5 bg-[#141414] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700 ease-out"
                        style={{
                          width: `${Math.max(bPct, 3)}%`,
                          background: bWins
                            ? "linear-gradient(90deg, #4488ff, #66aaff)"
                            : "linear-gradient(90deg, #4488ff88, #4488ff44)",
                        }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-[#00ff88] w-16 text-right truncate">
                      {m.name === "Cost" ? `$${m.c.toFixed(6)}` : m.c.toLocaleString()}
                    </span>
                    <div className="flex-1 h-5 bg-[#141414] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700 ease-out"
                        style={{
                          width: `${Math.max(cPct, 3)}%`,
                          background: !bWins
                            ? "linear-gradient(90deg, #00ff88, #44ffaa)"
                            : "linear-gradient(90deg, #00ff8888, #00ff8844)",
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex items-center gap-4 mt-4 pt-3 border-t border-border-default">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-[#4488ff]" />
            <span className="text-[10px] font-mono text-text-muted">{baselineLabel}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-[#00ff88]" />
            <span className="text-[10px] font-mono text-text-muted">{challengerLabel}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
