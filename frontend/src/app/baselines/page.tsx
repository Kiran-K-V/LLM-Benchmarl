"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import PageHeader from "@/components/layout/PageHeader";
import BaselineTable from "@/components/baselines/BaselineTable";
import Spinner from "@/components/ui/Spinner";
import { api } from "@/lib/api";

export default function BaselinesPage() {
  const router = useRouter();
  const [baselines, setBaselines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadBaselines = useCallback(async () => {
    try {
      const { baselines: b } = await api.getBaselines();
      setBaselines(b);
    } catch (err) {
      console.error("Failed to load baselines:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBaselines();
  }, [loadBaselines]);

  const handleDelete = async (id: string) => {
    try {
      await api.deleteBaseline(id);
      loadBaselines();
    } catch (err) {
      console.error("Failed to delete baseline:", err);
    }
  };

  const handleUpdateNote = async (id: string, note: string) => {
    try {
      await api.patchRun(id, { baseline_note: note });
      loadBaselines();
    } catch (err) {
      console.error("Failed to update note:", err);
    }
  };

  const handleRunChallenger = (baseline: any) => {
    router.push(`/compare?baseline=${baseline.id}`);
  };

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader
        title="Baseline Manager"
        subtitle="Manage your saved performance baselines"
      />

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Spinner size="lg" />
        </div>
      ) : (
        <BaselineTable
          baselines={baselines}
          onDelete={handleDelete}
          onUpdateNote={handleUpdateNote}
          onRunChallenger={handleRunChallenger}
        />
      )}
    </div>
  );
}
