"use client";

import { useState, useEffect, useCallback } from "react";
import PageHeader from "@/components/layout/PageHeader";
import RunsTable from "@/components/history/RunsTable";
import FamilyTimeline from "@/components/history/FamilyTimeline";
import RunDetailDrawer from "@/components/history/RunDetailDrawer";
import Spinner from "@/components/ui/Spinner";
import { api } from "@/lib/api";
import { Filter } from "lucide-react";

export default function HistoryPage() {
  const [runs, setRuns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRun, setSelectedRun] = useState<any>(null);
  const [filterModel, setFilterModel] = useState("");

  const loadRuns = useCallback(async () => {
    try {
      const params: any = {};
      if (filterModel) params.model_id = filterModel;
      const { runs: r } = await api.getRuns(params);
      setRuns(r);
    } catch (err) {
      console.error("Failed to load runs:", err);
    } finally {
      setLoading(false);
    }
  }, [filterModel]);

  useEffect(() => {
    loadRuns();
  }, [loadRuns]);

  const uniqueModels = [...new Set(runs.map((r) => r.model_id))];
  const completedRuns = runs.filter((r) => r.status === "completed");

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader
        title="Run History"
        subtitle="All evaluation runs with filtering and timeline view"
      />

      <div className="flex items-center gap-3 mb-4">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-text-muted" />
          <select
            value={filterModel}
            onChange={(e) => setFilterModel(e.target.value)}
            className="bg-inset border border-border-default rounded px-3 py-1.5 text-xs font-mono text-text-primary focus:outline-none focus:border-border-active"
          >
            <option value="">All models</option>
            {uniqueModels.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Spinner size="lg" />
        </div>
      ) : (
        <>
          <RunsTable
            runs={runs}
            onViewDetail={setSelectedRun}
          />
          <FamilyTimeline runs={completedRuns} />
        </>
      )}

      {selectedRun && (
        <RunDetailDrawer run={selectedRun} onClose={() => setSelectedRun(null)} />
      )}
    </div>
  );
}
