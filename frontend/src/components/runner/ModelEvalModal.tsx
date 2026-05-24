"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  X,
  Play,
  ExternalLink,
  GitCompare,
  Check,
  AlertTriangle,
  Clock,
} from "lucide-react";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import MetricCard from "@/components/ui/MetricCard";
import Badge from "@/components/ui/Badge";
import ElapsedTimer from "@/components/ui/ElapsedTimer";
import WorkflowGraph from "./WorkflowGraph";
import { api } from "@/lib/api";
import { formatMs, formatUsd, formatDate } from "@/lib/formatters";

type EvalStep = "idle" | "triggering" | "polling" | "completed" | "failed";

const PROVIDER_LABELS: Record<string, { label: string; color: string }> = {
  openai: { label: "OpenAI", color: "text-accent-green" },
  anthropic: { label: "Anthropic", color: "text-accent-amber" },
  google: { label: "Google Gemini", color: "text-blue-400" },
};

interface ModelEvalModalProps {
  model: { id: string; created: number; provider: string };
  onClose: () => void;
}

const EVAL_STEPS = [
  { key: "triggering", label: "Triggering Netra evaluation..." },
  { key: "polling", label: "Running... polling for results" },
  { key: "completed", label: "Evaluation complete" },
];

export default function ModelEvalModal({
  model,
  onClose,
}: ModelEvalModalProps) {
  const router = useRouter();
  const provider = PROVIDER_LABELS[model.provider] || {
    label: model.provider,
    color: "text-text-secondary",
  };

  const [lastRun, setLastRun] = useState<any>(null);
  const [loadingHistory, setLoadingHistory] = useState(true);

  const [evalStep, setEvalStep] = useState<EvalStep>("idle");
  const [evalStartTime, setEvalStartTime] = useState(0);
  const [evalError, setEvalError] = useState("");
  const [currentRunId, setCurrentRunId] = useState<string | null>(null);
  const [results, setResults] = useState<any>(null);
  const [netraRedirectUrl, setNetraRedirectUrl] = useState("");
  const [workflowGraph, setWorkflowGraph] = useState<any>(null);

  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const { runs } = await api.getRuns({ model_id: model.id });
        if (runs.length > 0) setLastRun(runs[0]);
      } catch {
        /* ignore */
      } finally {
        setLoadingHistory(false);
      }
    })();
  }, [model.id]);

  const fetchWorkflowGraph = useCallback(async () => {
    try {
      const { graph } = await api.getWorkflowGraph();
      if (graph) setWorkflowGraph(graph);
    } catch {
      /* non-critical */
    }
  }, []);

  const startEvaluation = async () => {
    setEvalStep("triggering");
    setEvalStartTime(Date.now());
    setResults(null);
    setEvalError("");
    setNetraRedirectUrl("");
    setWorkflowGraph(null);

    try {
      const resp = await api.startEvaluation(
        model.id,
        model.id,
        "flight_search"
      );
      setCurrentRunId(resp.run_id);
      setEvalStep("polling");

      pollRef.current = setInterval(async () => {
        try {
          const pollResp = await api.pollEvaluation(resp.run_id);
          if (pollResp.status === "completed") {
            if (pollRef.current) clearInterval(pollRef.current);
            setEvalStep("completed");
            setResults(pollResp.results);
            setNetraRedirectUrl(pollResp.netra_redirect_url || "");
            fetchWorkflowGraph();
          } else if (pollResp.status === "failed") {
            if (pollRef.current) clearInterval(pollRef.current);
            setEvalStep("failed");
            setEvalError("Evaluation failed");
          }
        } catch {
          /* keep polling */
        }
      }, 3000);
    } catch (err: any) {
      setEvalStep("failed");
      setEvalError(err.message);
    }
  };

  const handleCompare = () => {
    if (!currentRunId) return;
    onClose();
    router.push(`/compare?challenger=${currentRunId}`);
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={handleBackdropClick}
    >
      <div className="bg-surface border border-border-default rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border-default">
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold text-text-primary truncate">
              {model.id}
            </h2>
            <span className={`text-xs font-mono mt-0.5 block ${provider.color}`}>
              {provider.label}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-text-muted hover:text-text-primary hover:bg-raised transition-colors ml-3"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {/* Last run info */}
          <div className="rounded-lg border border-border-default bg-inset p-3">
            <div className="text-[11px] font-mono uppercase tracking-wider text-text-secondary mb-1">
              Last Evaluation
            </div>
            {loadingHistory ? (
              <div className="flex items-center gap-2 py-1">
                <Spinner size="sm" />
                <span className="text-xs text-text-muted">Loading...</span>
              </div>
            ) : lastRun ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-text-muted" />
                  <span className="text-sm text-text-primary">
                    {formatDate(lastRun.created_at)}
                  </span>
                </div>
                <Badge
                  variant={
                    lastRun.status === "completed"
                      ? "completed"
                      : lastRun.status === "failed"
                      ? "failed"
                      : "pending"
                  }
                >
                  {lastRun.status}
                </Badge>
              </div>
            ) : (
              <span className="text-sm text-text-muted">No previous runs</span>
            )}
          </div>

          {/* Run evaluation button */}
          {evalStep === "idle" && (
            <Button
              variant="run"
              size="md"
              onClick={startEvaluation}
              className="w-full"
            >
              <Play className="w-4 h-4" />
              Run Evaluation
            </Button>
          )}

          {/* Evaluation progress */}
          {evalStep !== "idle" && (
            <div className="rounded-lg border border-border-default bg-inset p-4">
              <div className="space-y-2.5">
                {EVAL_STEPS.map((s, i) => {
                  const stepKeys = ["triggering", "polling", "completed"];
                  const currentIdx = stepKeys.indexOf(evalStep);
                  const thisIdx = i;
                  const isDone = thisIdx < currentIdx;
                  const isActive = thisIdx === currentIdx;

                  return (
                    <div key={s.key} className="flex items-center gap-3">
                      <div className="w-5 h-5 flex items-center justify-center">
                        {isDone ? (
                          <Check className="w-4 h-4 text-accent-green" />
                        ) : isActive && evalStep !== "completed" ? (
                          <Spinner size="sm" />
                        ) : isActive && evalStep === "completed" ? (
                          <Check className="w-4 h-4 text-accent-green" />
                        ) : (
                          <div className="w-2 h-2 rounded-full bg-border-default" />
                        )}
                      </div>
                      <span
                        className={`text-sm ${
                          isDone
                            ? "text-text-secondary line-through"
                            : isActive
                            ? "text-text-primary font-medium"
                            : "text-text-muted"
                        }`}
                      >
                        {s.label}
                      </span>
                      {isActive && evalStep === "polling" && (
                        <ElapsedTimer startTime={evalStartTime} />
                      )}
                    </div>
                  );
                })}
              </div>

              {evalStep === "failed" && evalError && (
                <div className="flex items-center gap-2 mt-3 text-accent-red text-sm">
                  <AlertTriangle className="w-4 h-4" />
                  {evalError}
                </div>
              )}
            </div>
          )}

          {/* Results */}
          {evalStep === "completed" && results && (
            <div className="animate-fade-in space-y-4">
              <h3 className="text-sm font-semibold text-text-primary">
                Evaluation Results
              </h3>
              <div className="grid grid-cols-3 gap-3">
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
                  value={
                    results.total_tokens
                      ? results.total_tokens.toLocaleString()
                      : "—"
                  }
                  unit={results.total_tokens ? "tokens" : ""}
                  className="animate-fade-in stagger-3"
                />
              </div>

              {/* Workflow Graph */}
              {workflowGraph && <WorkflowGraph graph={workflowGraph} />}

              {/* Actions */}
              <div className="flex items-center gap-3 pt-3 border-t border-border-default">
                {netraRedirectUrl && (
                  <a
                    href={netraRedirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button variant="primary" size="sm">
                      <ExternalLink className="w-3.5 h-3.5" />
                      View in Netra
                    </Button>
                  </a>
                )}
                {currentRunId && (
                  <Button variant="primary" size="sm" onClick={handleCompare}>
                    <GitCompare className="w-3.5 h-3.5" />
                    Compare
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
