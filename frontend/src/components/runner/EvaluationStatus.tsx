"use client";

import Spinner from "@/components/ui/Spinner";
import ElapsedTimer from "@/components/ui/ElapsedTimer";
import { Check, AlertTriangle, Zap } from "lucide-react";

interface EvaluationStatusProps {
  step: "idle" | "triggering" | "polling" | "completed" | "failed";
  startTime: number;
  error?: string;
}

const steps = [
  { key: "triggering", label: "Triggering Netra evaluation..." },
  { key: "polling", label: "Running... polling for results" },
  { key: "completed", label: "Evaluation complete" },
];

export default function EvaluationStatus({
  step,
  startTime,
  error,
}: EvaluationStatusProps) {
  if (step === "idle") return null;

  return (
    <div className="rounded-lg border border-border-default bg-surface p-4 mt-4">
      <div className="space-y-3">
        {steps.map((s, i) => {
          const stepKeys = ["triggering", "polling", "completed"];
          const currentIdx = stepKeys.indexOf(step);
          const thisIdx = i;
          const isDone = thisIdx < currentIdx;
          const isActive = thisIdx === currentIdx;

          return (
            <div key={s.key} className="flex items-center gap-3">
              <div className="w-5 h-5 flex items-center justify-center">
                {isDone ? (
                  <Check className="w-4 h-4 text-accent-green" />
                ) : isActive && step !== "completed" ? (
                  <Spinner size="sm" />
                ) : isActive && step === "completed" ? (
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
              {isActive && step === "polling" && (
                <ElapsedTimer startTime={startTime} />
              )}
            </div>
          );
        })}
      </div>

      {step === "failed" && error && (
        <div className="flex items-center gap-2 mt-3 text-accent-red text-sm">
          <AlertTriangle className="w-4 h-4" />
          {error}
        </div>
      )}
    </div>
  );
}
