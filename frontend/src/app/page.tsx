"use client";

import { useState, useEffect, useCallback } from "react";
import PageHeader from "@/components/layout/PageHeader";
import ModelList from "@/components/runner/ModelList";
import ModelEvalModal from "@/components/runner/ModelEvalModal";
import Spinner from "@/components/ui/Spinner";
import { api } from "@/lib/api";

export default function RunnerPage() {
  const [models, setModels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedModel, setSelectedModel] = useState<any | null>(null);
  const [lastRunMap, setLastRunMap] = useState<Record<string, string>>({});

  const loadModels = useCallback(async () => {
    try {
      const [{ models: m }, { runs }] = await Promise.all([
        api.getModels(),
        api.getRuns(),
      ]);
      setModels(m);

      const runMap: Record<string, string> = {};
      for (const run of runs) {
        if (run.status === "completed" && run.model_id && run.created_at) {
          if (!runMap[run.model_id] || run.created_at > runMap[run.model_id]) {
            runMap[run.model_id] = run.created_at;
          }
        }
      }
      setLastRunMap(runMap);
    } catch (err: any) {
      console.error("Failed to load models:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadModels();
  }, [loadModels]);

  const handleModelClick = (modelId: string) => {
    const model = models.find((m) => m.id === modelId);
    if (model) setSelectedModel(model);
  };

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader
        title="LLM Benchmark"
        subtitle="Select a model to evaluate its performance"
      />

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Spinner size="lg" />
        </div>
      ) : models.length === 0 ? (
        <div className="text-center py-20 text-text-secondary">
          No models found. Check your API keys in the .env file.
        </div>
      ) : (
        <ModelList
          models={models}
          selectedId={selectedModel?.id ?? null}
          onSelect={handleModelClick}
          lastRunMap={lastRunMap}
        />
      )}

      {selectedModel && (
        <ModelEvalModal
          model={selectedModel}
          onClose={() => setSelectedModel(null)}
        />
      )}
    </div>
  );
}
