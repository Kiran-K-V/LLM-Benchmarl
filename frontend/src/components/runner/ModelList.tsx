"use client";

import { useState, useMemo } from "react";
import ModelCard from "./ModelCard";
import { Search, ChevronDown, ChevronUp } from "lucide-react";

interface Model {
  id: string;
  created: number;
  provider: string;
}

interface ModelListProps {
  models: Model[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  lastRunMap: Record<string, string>;
}

const PROVIDER_ORDER = ["openai", "anthropic", "google"];
const INITIAL_PER_PROVIDER = 8;

const PROVIDER_META: Record<string, { label: string; accent: string; tagBg: string }> = {
  openai: { label: "OpenAI", accent: "text-accent-green", tagBg: "bg-accent-green/10 text-accent-green" },
  anthropic: { label: "Anthropic", accent: "text-accent-amber", tagBg: "bg-accent-amber/10 text-accent-amber" },
  google: { label: "Google", accent: "text-accent-blue", tagBg: "bg-accent-blue/10 text-accent-blue" },
};

export default function ModelList({
  models,
  selectedId,
  onSelect,
  lastRunMap,
}: ModelListProps) {
  const [search, setSearch] = useState("");
  const [expandedProviders, setExpandedProviders] = useState<Set<string>>(new Set());

  const providers = useMemo(() => {
    const set = new Set(models.map((m) => m.provider));
    return PROVIDER_ORDER.filter((p) => set.has(p));
  }, [models]);

  const filteredBySearch = useMemo(() => {
    if (!search.trim()) return models;
    const q = search.toLowerCase();
    return models.filter((m) => m.id.toLowerCase().includes(q));
  }, [models, search]);

  const grouped = useMemo(() => {
    const map: Record<string, Model[]> = {};
    for (const p of providers) {
      map[p] = filteredBySearch.filter((m) => m.provider === p);
    }
    return map;
  }, [filteredBySearch, providers]);

  const toggleExpand = (provider: string) => {
    setExpandedProviders((prev) => {
      const next = new Set(prev);
      if (next.has(provider)) next.delete(provider);
      else next.add(provider);
      return next;
    });
  };

  const isSearching = search.trim().length > 0;

  return (
    <div className="space-y-6">
      {/* Search bar */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search models..."
          className="w-full pl-9 pr-4 py-2 rounded-lg border border-border-default bg-inset text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-border-active transition-colors"
        />
      </div>

      {/* Provider groups */}
      {providers.map((provider) => {
        const providerModels = grouped[provider] || [];
        if (providerModels.length === 0) return null;

        const meta = PROVIDER_META[provider] || { label: provider, accent: "text-text-secondary", tagBg: "bg-surface text-text-secondary" };
        const isExpanded = expandedProviders.has(provider) || isSearching;
        const visible = isExpanded ? providerModels : providerModels.slice(0, INITIAL_PER_PROVIDER);
        const hasMore = providerModels.length > INITIAL_PER_PROVIDER;

        return (
          <div key={provider}>
            {/* Provider heading */}
            <div className="flex items-center gap-3 mb-3">
              <span className={`text-sm font-semibold ${meta.accent}`}>
                {meta.label}
              </span>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${meta.tagBg}`}>
                {providerModels.length} model{providerModels.length !== 1 ? "s" : ""}
              </span>
              <div className="flex-1 h-px bg-border-default" />
            </div>

            {/* Model grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
              {visible.map((model) => (
                <ModelCard
                  key={model.id}
                  model={model}
                  lastRunDate={lastRunMap[model.id] || null}
                  selected={selectedId === model.id}
                  onClick={() => onSelect(model.id)}
                />
              ))}
            </div>

            {/* Show more / less */}
            {hasMore && !isSearching && (
              <button
                onClick={() => toggleExpand(provider)}
                className="flex items-center gap-1 mt-2.5 text-xs text-text-secondary hover:text-text-primary transition-colors"
              >
                {isExpanded ? (
                  <>Show less <ChevronUp className="w-3 h-3" /></>
                ) : (
                  <>Show {providerModels.length - INITIAL_PER_PROVIDER} more <ChevronDown className="w-3 h-3" /></>
                )}
              </button>
            )}
          </div>
        );
      })}

      {/* No results */}
      {filteredBySearch.length === 0 && (
        <div className="text-center py-12 text-text-muted text-sm">
          No models match &ldquo;{search}&rdquo;
        </div>
      )}
    </div>
  );
}
