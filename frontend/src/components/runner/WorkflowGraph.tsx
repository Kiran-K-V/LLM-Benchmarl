"use client";

import { Cpu, Wrench, Check, AlertTriangle, Clock } from "lucide-react";

interface Stage {
  stage: number;
  name: string;
  type: "llm" | "tool";
  input_summary: string;
  output_summary: string;
  duration_ms: number;
  status: string;
}

interface WorkflowGraphProps {
  graph: {
    pipeline: string;
    model_id: string;
    total_duration_ms: number;
    stages: Stage[];
  };
}

export default function WorkflowGraph({ graph }: WorkflowGraphProps) {
  return (
    <div className="mt-4">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-xs font-mono uppercase tracking-wider text-text-secondary">
          Workflow Execution Graph
        </h4>
        <span className="text-xs font-mono text-text-muted">
          {(graph.total_duration_ms / 1000).toFixed(2)}s total
        </span>
      </div>

      <div className="relative">
        {graph.stages.map((stage, idx) => {
          const isLast = idx === graph.stages.length - 1;
          const isFailed = stage.status === "failed";
          const isLLM = stage.type === "llm";

          return (
            <div key={stage.stage} className="relative flex gap-3">
              {/* Vertical connector line */}
              <div className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                    isFailed
                      ? "bg-accent-red/10 border-accent-red/30"
                      : isLLM
                      ? "bg-accent-blue/10 border-accent-blue/30"
                      : "bg-accent-green/10 border-accent-green/30"
                  }`}
                >
                  {isFailed ? (
                    <AlertTriangle className="w-3.5 h-3.5 text-accent-red" />
                  ) : isLLM ? (
                    <Cpu className="w-3.5 h-3.5 text-accent-blue" />
                  ) : (
                    <Wrench className="w-3.5 h-3.5 text-accent-green" />
                  )}
                </div>
                {!isLast && (
                  <div className="w-px flex-1 min-h-[16px] bg-border-default" />
                )}
              </div>

              {/* Stage content */}
              <div className={`flex-1 pb-4 ${isLast ? "pb-0" : ""}`}>
                <div className="rounded-lg border border-border-default bg-inset p-3 transition-all hover:border-border-hover">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-text-muted">
                        S{stage.stage}
                      </span>
                      <span className="text-sm font-medium text-text-primary">
                        {stage.name}
                      </span>
                      <span
                        className={`text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded ${
                          isLLM
                            ? "text-accent-blue bg-accent-blue/10"
                            : "text-accent-green bg-accent-green/10"
                        }`}
                      >
                        {stage.type}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3 h-3 text-text-muted" />
                      <span className="text-xs font-mono text-text-secondary">
                        {stage.duration_ms < 1000
                          ? `${Math.round(stage.duration_ms)}ms`
                          : `${(stage.duration_ms / 1000).toFixed(2)}s`}
                      </span>
                      {!isFailed && (
                        <Check className="w-3 h-3 text-accent-green ml-1" />
                      )}
                    </div>
                  </div>

                  {/* I/O details (collapsed by default via max-h) */}
                  <details className="group">
                    <summary className="text-[11px] text-text-muted cursor-pointer hover:text-text-secondary select-none">
                      Show input/output
                    </summary>
                    <div className="mt-2 space-y-2">
                      <div>
                        <div className="text-[10px] font-mono uppercase tracking-wider text-text-muted mb-0.5">
                          Input
                        </div>
                        <pre className="text-xs text-text-secondary bg-base rounded p-2 overflow-x-auto max-h-24 overflow-y-auto font-mono whitespace-pre-wrap break-all">
                          {stage.input_summary}
                        </pre>
                      </div>
                      <div>
                        <div className="text-[10px] font-mono uppercase tracking-wider text-text-muted mb-0.5">
                          Output
                        </div>
                        <pre className="text-xs text-text-secondary bg-base rounded p-2 overflow-x-auto max-h-32 overflow-y-auto font-mono whitespace-pre-wrap break-all">
                          {stage.output_summary}
                        </pre>
                      </div>
                    </div>
                  </details>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
