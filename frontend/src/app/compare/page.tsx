"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import PageHeader from "@/components/layout/PageHeader";
import RunSelector from "@/components/comparison/RunSelector";
import VerdictStamp from "@/components/comparison/VerdictStamp";
import EvaluatorTable from "@/components/comparison/EvaluatorTable";
import CompareCharts from "@/components/comparison/CompareCharts";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import Badge from "@/components/ui/Badge";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/formatters";
import { GitCompare, ExternalLink, Copy, Check } from "lucide-react";

export default function ComparePage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-20">
          <Spinner size="lg" />
        </div>
      }
    >
      <ComparePageInner />
    </Suspense>
  );
}

function ComparePageInner() {
  const searchParams = useSearchParams();
  const preBaseline = searchParams.get("baseline") || "";
  const preChallenger = searchParams.get("challenger") || "";

  const [runs, setRuns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [baselineId, setBaselineId] = useState(preBaseline);
  const [challengerId, setChallengerId] = useState(preChallenger);
  const [comparison, setComparison] = useState<any>(null);
  const [comparing, setComparing] = useState(false);
  const [copied, setCopied] = useState(false);

  const loadRuns = useCallback(async () => {
    try {
      const { runs: r } = await api.getRuns();
      setRuns(r.filter((run: any) => run.status === "completed"));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadRuns(); }, [loadRuns]);

  const baselineRuns = runs.filter((r) => r.is_baseline);

  const handleCompare = async () => {
    if (!baselineId || !challengerId) return;
    setComparing(true);
    try {
      setComparison(await api.createComparison(baselineId, challengerId));
    } catch (err) {
      console.error(err);
    } finally {
      setComparing(false);
    }
  };

  const handleCopy = () => {
    if (!comparison?.summary_text) return;
    navigator.clipboard.writeText(comparison.summary_text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader
        title="Model Comparison"
        subtitle="Compare baseline vs challenger — like git diff for model performance"
      />

      {loading ? (
        <div className="flex items-center justify-center py-20"><Spinner size="lg" /></div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <RunSelector
              label="Baseline Run"
              runs={baselineRuns.length > 0 ? baselineRuns : runs}
              selectedId={baselineId}
              onChange={setBaselineId}
            />
            <RunSelector label="Challenger Run" runs={runs} selectedId={challengerId} onChange={setChallengerId} />
          </div>

          <Button
            variant="run"
            size="md"
            onClick={handleCompare}
            disabled={!baselineId || !challengerId || comparing || baselineId === challengerId}
            className="mb-6"
          >
            {comparing ? <Spinner size="sm" /> : <GitCompare className="w-4 h-4" />}
            {comparing ? "Comparing..." : "Compare Runs"}
          </Button>

          {comparison && (
            <div className="space-y-6">
              {/* Header */}
              <div className="animate-fade-in rounded-xl border border-border-default bg-surface p-6">
                <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-8">
                    <div className="text-center">
                      <div className="text-sm font-mono font-semibold text-[#4488ff]">
                        {comparison.baseline_run?.model_id}
                      </div>
                      <div className="text-[10px] font-mono text-text-muted mt-0.5">
                        {comparison.baseline_run?.created_at ? formatDate(comparison.baseline_run.created_at) : ""}
                      </div>
                      <Badge variant="baseline" className="mt-1.5">baseline</Badge>
                    </div>
                    <span className="text-3xl text-text-muted/30 font-extralight select-none">vs</span>
                    <div className="text-center">
                      <div className="text-sm font-mono font-semibold text-accent-green">
                        {comparison.challenger_run?.model_id}
                      </div>
                      <div className="text-[10px] font-mono text-text-muted mt-0.5">
                        {comparison.challenger_run?.created_at ? formatDate(comparison.challenger_run.created_at) : ""}
                      </div>
                      <Badge variant="completed" className="mt-1.5">challenger</Badge>
                    </div>
                  </div>
                  <VerdictStamp verdict={comparison.verdict} />
                </div>
              </div>


              {/* Charts */}
              {comparison.baseline_run?.results && comparison.challenger_run?.results && (
                <CompareCharts
                  baselineResults={comparison.baseline_run.results}
                  challengerResults={comparison.challenger_run.results}
                  baselineLabel={comparison.baseline_run.model_id}
                  challengerLabel={comparison.challenger_run.model_id}
                />
              )}

              {/* Evaluator table */}
              {comparison.baseline_run?.evaluator_results?.length > 0 &&
                comparison.challenger_run?.evaluator_results?.length > 0 && (
                  <EvaluatorTable
                    baselineEvals={comparison.baseline_run.evaluator_results}
                    challengerEvals={comparison.challenger_run.evaluator_results}
                  />
                )}

              {/* Summary */}
              {comparison.summary_text && (
                <div className="animate-fade-in rounded-xl border border-border-default bg-inset p-4 text-sm font-mono text-text-secondary">
                  {comparison.summary_text}
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-3">
                {comparison.baseline_run?.netra_redirect_url && (
                  <a href={comparison.baseline_run.netra_redirect_url} target="_blank" rel="noopener noreferrer">
                    <Button variant="primary" size="sm"><ExternalLink className="w-3.5 h-3.5" />Baseline in Netra</Button>
                  </a>
                )}
                {comparison.challenger_run?.netra_redirect_url && (
                  <a href={comparison.challenger_run.netra_redirect_url} target="_blank" rel="noopener noreferrer">
                    <Button variant="primary" size="sm"><ExternalLink className="w-3.5 h-3.5" />Challenger in Netra</Button>
                  </a>
                )}
                {comparison.summary_text && (
                  <Button variant="ghost" size="sm" onClick={handleCopy}>
                    {copied ? <Check className="w-3.5 h-3.5 text-accent-green" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? "Copied!" : "Copy Summary"}
                  </Button>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
