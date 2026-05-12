const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || res.statusText);
  }
  return res.json();
}

export const api = {
  getModels: () => request<{ models: any[] }>("/api/models"),

  startEvaluation: (model_id: string, model_name: string, workflow_type?: string) =>
    request<{ run_id: string; netra_run_id: string; status: string }>(
      "/api/evaluate",
      { method: "POST", body: JSON.stringify({ model_id, model_name, workflow_type }) }
    ),

  pollEvaluation: (runId: string) =>
    request<any>(`/api/evaluate/${runId}`),

  getRuns: (params?: { model_id?: string; baseline_only?: boolean }) => {
    const qs = new URLSearchParams();
    if (params?.model_id) qs.set("model_id", params.model_id);
    if (params?.baseline_only) qs.set("baseline_only", "true");
    return request<{ runs: any[] }>(`/api/runs?${qs.toString()}`);
  },

  getRun: (runId: string) => request<any>(`/api/runs/${runId}`),

  patchRun: (runId: string, body: { is_baseline?: boolean; baseline_note?: string }) =>
    request<any>(`/api/runs/${runId}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),

  getBaselines: () => request<{ baselines: any[] }>("/api/baselines"),

  deleteBaseline: (runId: string) =>
    request<any>(`/api/baselines/${runId}`, { method: "DELETE" }),

  createComparison: (baseline_run_id: string, challenger_run_id: string) =>
    request<any>("/api/comparisons", {
      method: "POST",
      body: JSON.stringify({ baseline_run_id, challenger_run_id }),
    }),

  getComparisons: () => request<{ comparisons: any[] }>("/api/comparisons"),

  getWorkflowGraph: () => request<{ graph: any }>("/api/workflow-graph"),
};
