export type Signal = "safe" | "caution" | "danger";

export type CheckResult = {
  check_name: string;
  status: Signal;
  details?: { finding?: string; recommendation?: string } | null;
};

export type DeployCheck = {
  id: number;
  pr_number: number;
  repo_name: string;
  commit_sha: string | null;
  status: "pending" | "success" | "failed" | "error";
  confidence_score: number | null;
  summary_text: string | null;
  created_at: string;
  results?: CheckResult[];
};

/** The eight checks. `id` is the settings key, `name` is what the API returns as check_name. */
export const ENGINES = [
  { id: "env_var", name: "Env Var Validator", desc: "New env var references must exist in Vercel or .env.example." },
  { id: "db_migration", name: "Database Migration Classifier", desc: "Flags destructive or table-locking schema changes." },
  { id: "rollback", name: "Rollback Plan Verifier", desc: "New migrations must ship a working downgrade." },
  { id: "performance", name: "Performance & N+1 Queries", desc: "Database calls inside loops, with an AI-suggested fix." },
  { id: "config_archaeology", name: "Config Archaeology", desc: "Scores config changes using git history and recorded incidents." },
  { id: "infra_diff", name: "Infrastructure Diff Scanner", desc: "Terraform, Docker, CI and deploy config changes." },
  { id: "traffic_window", name: "Deploy Window Check", desc: "Warns on Friday evening and weekend merges." },
  { id: "custom_rules", name: "Custom Rule Scanner", desc: "Runs your own regex rules on every added line." },
] as const;

/** The signal a whole pull request shows. "success" with a caution inside is amber. */
export function signalOf(c: DeployCheck): Signal | "pending" {
  if (c.status === "failed") return "danger";
  if (c.status !== "success") return "pending";
  return c.results?.some((r) => r.status === "caution") ? "caution" : "safe";
}

export function signalLabel(c: DeployCheck): string {
  if (c.status === "error") return "Error";
  return { danger: "Held", caution: "Caution", safe: "Clear", pending: "Checking" }[signalOf(c)];
}
