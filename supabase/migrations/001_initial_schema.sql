-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- benchmark_runs
create table benchmark_runs (
  id uuid primary key default uuid_generate_v4(),
  model_id text not null,
  model_name text not null,
  netra_run_id text,
  netra_redirect_url text,
  is_baseline boolean default false,
  baseline_note text,
  status text not null default 'pending'
    check (status in ('pending', 'running', 'completed', 'failed')),
  created_at timestamptz default now()
);

-- netra_results (1:1 with benchmark_runs)
create table netra_results (
  id uuid primary key default uuid_generate_v4(),
  run_id uuid not null references benchmark_runs(id) on delete cascade,
  total_items int,
  passed_items int,
  failed_items int,
  duration_ms int,
  total_cost_usd double precision,
  average_latency_ms double precision,
  success_rate double precision,
  raw_response jsonb,
  unique(run_id)
);

-- evaluator_results (many per run)
create table evaluator_results (
  id uuid primary key default uuid_generate_v4(),
  run_id uuid not null references benchmark_runs(id) on delete cascade,
  evaluator_name text not null,
  score boolean,
  is_passed boolean,
  reason text
);

-- comparisons
create table comparisons (
  id uuid primary key default uuid_generate_v4(),
  baseline_run_id uuid not null references benchmark_runs(id),
  challenger_run_id uuid not null references benchmark_runs(id),
  verdict text check (verdict in ('IMPROVED', 'REGRESSED', 'MIXED')),
  summary_text text,
  created_at timestamptz default now()
);

-- Indexes
create index idx_runs_model on benchmark_runs(model_id);
create index idx_runs_baseline on benchmark_runs(is_baseline) where is_baseline = true;
create index idx_results_run on netra_results(run_id);
create index idx_evaluators_run on evaluator_results(run_id);
