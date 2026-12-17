// Animated architecture scenes. Engine: src/components/Flow.tsx (ported from the
// runner-fleet handbook's widget). Grid: 4 columns x 3 rows, 176x64 nodes, 4px grid.
// Column edges: 24|200 296|472 568|744 840|1016. Row edges: 40|104 216|280 392|456.

export type Kind = "n" | "a" | "store" | "g"; // normal, accent (focal), data store, designed-only
export type Node = { id: string; x: number; y: number; name: string; sub?: string; kind?: Kind };
export type Link = {
  id: string;
  pts: [number, number][];
  t?: string; // label, <= 14 chars, caps
  side?: "left" | "right"; // label side on vertical segments
  dash?: boolean;
};
export type Packet = { l: string; t: string; k?: "bad" | "slate"; d?: number; r?: boolean };
export type Verdict = "ok" | "bad" | "warn" | "info";
export type Step = {
  cap: string;
  hi?: string[];
  pk?: Packet[];
  end?: { id: string; t: string; k: Verdict };
  dead?: string[];
};
export type Flow = { label: string; verdict: Verdict; summary: string; steps: Step[] };
export type Scene = { id: string; title: string; desc: string; nodes: Node[]; links: Link[]; flows: Flow[] };

const COL = [24, 296, 568, 840];
const ROW = [40, 216, 392];
const n = (id: string, c: number, r: number, name: string, sub?: string, kind?: Kind): Node => ({
  id, x: COL[c], y: ROW[r], name, sub, kind,
});

export const scenes: Record<string, Scene> = {
  ncd: {
    id: "ncd",
    title: "Table-grounded retrieval",
    desc: "A question is routed to a subject area, candidate tables are scored from a broad search, a filtered search and the live schema ground the prompt, and a validator checks the SQL before Postgres runs it.",
    nodes: [
      n("q", 0, 0, "Question", "“PACS in Bihar?”"),
      n("router", 1, 0, "Module router", "8 subject areas"),
      n("broad", 2, 0, "Broad search", "Qdrant · top 30 × 3"),
      n("score", 3, 0, "Table scoring", "rank-weighted, no model", "a"),
      n("filtered", 3, 1, "Filtered search", "only chosen tables"),
      n("schema", 2, 1, "Schema catalog", "pg_attribute · 404"),
      n("llm", 1, 1, "LLM", "vLLM · temperature 0"),
      n("val", 1, 2, "SQL validator", "sqlglot · repair × 2", "a"),
      n("pg", 2, 2, "PostgreSQL", "materialized views", "store"),
    ],
    links: [
      { id: "l1", pts: [[200, 72], [296, 72]] },
      { id: "l2", pts: [[472, 72], [568, 72]], t: "MODULE" },
      { id: "l3", pts: [[744, 72], [840, 72]], t: "TOP-30 ×3" },
      { id: "l4", pts: [[928, 104], [928, 216]], t: "TOP TABLES" },
      { id: "l5", pts: [[840, 248], [744, 248]], t: "EXAMPLES" },
      { id: "l6", pts: [[568, 248], [472, 248]], t: "SCHEMA" },
      { id: "l7", pts: [[384, 280], [384, 392]], t: "SQL" },
      { id: "l8", pts: [[472, 424], [568, 424]], t: "VALID" },
      { id: "l9", pts: [[296, 440], [256, 440], [256, 256], [296, 256]], t: "REPAIR ×2", side: "left", dash: true },
      { id: "l10", pts: [[656, 392], [656, 280]], t: "PG_ATTRIBUTE", dash: true },
    ],
    flows: [
      {
        label: "A normal question",
        verdict: "ok",
        summary: "Router → broad search → table scores → filtered search + real schema → SQL at temperature 0 → validated → run.",
        steps: [
          { cap: "“How many PACS are in Bihar?” The router picks the <b>Cooperative</b> module, so only that module's collections are searched.", hi: ["q", "router", "broad"], pk: [{ l: "l1", t: "PACS in Bihar?" }, { l: "l2", t: "COOPERATIVE", d: 900 }] },
          { cap: "Stage A pulls the top 30 example queries, schema chunks and docs. Every table they mention gets a score: <b>0.35 ÷ rank</b> from examples, 0.25 from schema, 0.15 from docs, plus keyword hits. No reranker model, just arithmetic.", hi: ["broad", "score"], pk: [{ l: "l3", t: "30 + 30 + 30" }] },
          { cap: "Stage B searches again, filtered on the server to the winning tables. The schema catalog adds every column that really exists, including materialized views.", hi: ["score", "filtered", "schema"], pk: [{ l: "l4", t: "pacs, master" }, { l: "l5", t: "15 examples", d: 800 }] },
          { cap: "The model gets a prompt listing only the allowed tables, columns, joins and required filters.", hi: ["schema", "llm"], pk: [{ l: "l6", t: "allowed schema" }] },
          { cap: "The validator checks every table and column against the catalog. It passes, so Postgres runs it.", hi: ["llm", "val", "pg"], pk: [{ l: "l7", t: "SELECT …" }, { l: "l8", t: "valid", d: 900 }], end: { id: "pg", t: "✓ ANSWER", k: "ok" } },
        ],
      },
      {
        label: "An invented column",
        verdict: "warn",
        summary: "The validator catches a column that doesn't exist and sends a repair prompt; the second attempt runs.",
        steps: [
          { cap: "The model writes <code>s.annual_profit</code>, a column that doesn't exist anywhere.", hi: ["llm", "val"], pk: [{ l: "l7", t: "s.annual_profit", k: "bad" }] },
          { cap: "The validator rejects it and sends back a repair prompt that lists the real columns for that table.", hi: ["val", "llm"], pk: [{ l: "l9", t: "repair prompt", k: "slate" }] },
          { cap: "The second attempt uses <code>paid_up_share</code>, which exists. It passes and runs. Two attempts at most, so a bad question can't loop.", hi: ["llm", "val", "pg"], pk: [{ l: "l7", t: "paid_up_share" }, { l: "l8", t: "valid", d: 900 }], end: { id: "pg", t: "✓ REPAIRED", k: "warn" } },
        ],
      },
      {
        label: "Same question, twice",
        verdict: "info",
        summary: "The same question once gave 251,143 and 250,014. Paraphrase coverage, required filters and temperature 0 made it stable.",
        steps: [
          { cap: "Before: “dairy cooperatives in India” returned <b>251,143</b> once and <b>250,014</b> the next time. Different examples were retrieved, and some runs dropped a required filter.", hi: ["broad", "llm"] },
          { cap: "Fix 1: hand-written paraphrases of each question, so any wording retrieves the same canonical SQL.", hi: ["broad", "score"], pk: [{ l: "l3", t: "same examples" }] },
          { cap: "Fix 2: required filters (<code>status</code>, <code>is_draft</code>, <code>is_approved</code>) are spelled out in the prompt, and temperature is 0.", hi: ["schema", "llm"], pk: [{ l: "l6", t: "required filters" }] },
          { cap: "Same question, same SQL, same number, every time.", hi: ["val", "pg"], pk: [{ l: "l8", t: "same SQL" }], end: { id: "pg", t: "✓ STABLE", k: "ok" } },
        ],
      },
    ],
  },

  askdb: {
    id: "askdb",
    title: "The askDB agent",
    desc: "A PydanticAI agent chooses among search, schema, SQL, clarification and root-cause tools; SQL is read-only and row-level secured, paused runs live in Redis, and progress streams to the user.",
    nodes: [
      n("user", 0, 0, "User", "live reasoning (SSE)"),
      n("agent", 1, 0, "Agent", "PydanticAI · budgets", "a"),
      n("search", 2, 0, "semantic_search", "Qdrant + reranker"),
      n("describe", 2, 1, "describe_tables", "DDL + foreign keys"),
      n("exec", 2, 2, "execute_sql", "1 SELECT · RLS · 50 rows", "a"),
      n("db", 3, 2, "Customer database", "Postgres, MySQL, …", "store"),
      n("rca", 1, 2, "Root-cause sub-agent", "own tools + budget"),
      n("ask", 0, 1, "ask_user", "pauses the run"),
      n("redis", 0, 2, "Redis", "paused runs · TTL", "store"),
    ],
    links: [
      { id: "a1", pts: [[200, 72], [296, 72]], t: "QUESTION" },
      { id: "a2", pts: [[472, 56], [568, 56]], t: "SEARCH" },
      { id: "a3", pts: [[472, 72], [536, 72], [536, 248], [568, 248]] },
      { id: "a4", pts: [[472, 88], [520, 88], [520, 408], [568, 408]] },
      { id: "a5", pts: [[744, 424], [840, 424]], t: "READ-ONLY" },
      { id: "a6", pts: [[412, 104], [412, 392]], t: "WHY?" },
      { id: "a7", pts: [[356, 104], [356, 248], [200, 248]], t: "CLARIFY" },
      { id: "a8", pts: [[112, 280], [112, 392]], t: "PARK RUN" },
      { id: "a9", pts: [[472, 440], [568, 440]] },
    ],
    flows: [
      {
        label: "A simple question",
        verdict: "ok",
        summary: "Search for context → run one read-only, row-secured query → stream the answer back.",
        steps: [
          { cap: "“Top five regions by sales value this year.” The agent decides it needs context first.", hi: ["user", "agent", "search"], pk: [{ l: "a1", t: "top 5 regions" }, { l: "a2", t: "search", d: 900 }] },
          { cap: "It runs one query. The SQL tool allows a single SELECT, adds the user's row-level security filters, and uses a connection the model never sees.", hi: ["agent", "exec", "db"], pk: [{ l: "a4", t: "SELECT … LIMIT 5" }, { l: "a5", t: "read-only", d: 1500 }] },
          { cap: "Each tool call is streamed to the user as it happens, then the answer and chart.", hi: ["user", "agent"], pk: [{ l: "a1", t: "answer + chart", r: true, k: "slate" }], end: { id: "user", t: "✓ ANSWERED", k: "ok" } },
        ],
      },
      {
        label: "“Why did sales drop?”",
        verdict: "info",
        summary: "A root-cause question goes to a sub-agent with its own tools and budget, which queries step by step.",
        steps: [
          { cap: "“Why did my sales in Bihar drop 20%?” One query can't answer that, so the agent hands it to the root-cause sub-agent.", hi: ["user", "agent", "rca"], pk: [{ l: "a1", t: "why −20%?" }, { l: "a6", t: "root cause", d: 900 }] },
          { cap: "The sub-agent has its own three tools and its own limits, follows foreign keys between tables, and queries step by step: by district, by product, by month.", hi: ["rca", "exec", "db"], pk: [{ l: "a9", t: "by district" }, { l: "a9", t: "by product", d: 1400 }, { l: "a5", t: "read-only", d: 900 }] },
          { cap: "It returns a finding backed by numbers it actually fetched. The prompt forbids stating a number no tool returned.", hi: ["agent", "user"], pk: [{ l: "a1", t: "finding + evidence", r: true, k: "slate" }], end: { id: "user", t: "✓ EXPLAINED", k: "ok" } },
        ],
      },
      {
        label: "An unclear question",
        verdict: "warn",
        summary: "The agent asks; the paused run is parked in Redis so any worker can resume it.",
        steps: [
          { cap: "“Show me performance.” Performance of what? The agent calls <code>ask_user</code>.", hi: ["user", "agent", "ask"], pk: [{ l: "a1", t: "show performance" }, { l: "a7", t: "which metric?", d: 900 }] },
          { cap: "The paused run is stored in Redis with a TTL, so the answer can land on any worker, even after a restart.", hi: ["ask", "redis"], pk: [{ l: "a8", t: "park run" }] },
          { cap: "The user answers “sales value”, and the run resumes where it stopped.", hi: ["user", "agent"], pk: [{ l: "a1", t: "sales value" }], end: { id: "agent", t: "↻ RESUMED", k: "warn" } },
        ],
      },
    ],
  },

  silverml: {
    id: "silverml",
    title: "SilverML's honest-evaluation loop",
    desc: "A CSV passes a readiness gate, gets features and a model search, then must beat a naive baseline on a frozen holdout; a judge retries one change at a time, and the baseline ships if the model still loses.",
    nodes: [
      n("up", 0, 0, "Upload", "any CSV"),
      n("ready", 1, 0, "Readiness gate", "enough data?"),
      n("feat", 2, 0, "Clean + features", "lags, encodings"),
      n("search", 3, 0, "Model search", "Optuna · 10+ models"),
      n("gate", 3, 1, "Holdout gate", "beat naive, or don't ship", "a"),
      n("judge", 2, 1, "Backtrack judge", "one change at a time"),
      n("ship", 3, 2, "Ship the model", "best attempt"),
      n("base", 2, 2, "Ship the baseline", "and say why"),
    ],
    links: [
      { id: "s1", pts: [[200, 72], [296, 72]], t: "CSV" },
      { id: "s2", pts: [[472, 72], [568, 72]], t: "READY" },
      { id: "s3", pts: [[744, 72], [840, 72]], t: "FEATURES" },
      { id: "s4", pts: [[928, 104], [928, 216]], t: "BEST MODEL" },
      { id: "s5", pts: [[840, 248], [744, 248]], t: "LOSES" },
      { id: "s6", pts: [[656, 216], [656, 104]], t: "ONE CHANGE", dash: true },
      { id: "s7", pts: [[988, 280], [988, 392]], t: "BEATS IT", side: "left" },
      { id: "s8", pts: [[868, 280], [868, 336], [656, 336], [656, 392]], t: "STILL LOSES" },
    ],
    flows: [
      {
        label: "The model wins",
        verdict: "ok",
        summary: "House prices: LightGBM beats the baseline on the frozen holdout (R² 0.898) and ships.",
        steps: [
          { cap: "A house-price CSV arrives. The readiness gate checks there's enough clean data for the task.", hi: ["up", "ready"], pk: [{ l: "s1", t: "house_prices.csv" }] },
          { cap: "Each stage has its own agent with only that stage's tools: cleaning, encodings, then an Optuna search across model families.", hi: ["ready", "feat", "search"], pk: [{ l: "s2", t: "ok" }, { l: "s3", t: "features", d: 900 }] },
          { cap: "The best model is scored on a holdout frozen before any attempt. LightGBM reaches <b>R² 0.898</b>, clearly ahead of the baseline.", hi: ["search", "gate"], pk: [{ l: "s4", t: "LightGBM" }] },
          { cap: "It ships, with the report and charts.", hi: ["gate", "ship"], pk: [{ l: "s7", t: "R² 0.898" }], end: { id: "ship", t: "✓ SHIPPED", k: "ok" } },
        ],
      },
      {
        label: "Overfitting caught",
        verdict: "warn",
        summary: "Inventory: cross-validation said R² 0.88, but the holdout was 4.2% worse than yesterday's value, so the baseline ships.",
        steps: [
          { cap: "Inventory data. XGBoost looks great in cross-validation: <b>R² 0.88</b>.", hi: ["search", "gate"], pk: [{ l: "s4", t: "XGBoost · CV 0.88" }] },
          { cap: "On the frozen holdout it is <b>4.2% worse</b> than copying yesterday's value (MASE 1.04). The gate says no.", hi: ["gate", "judge"], pk: [{ l: "s5", t: "loses to naive", k: "bad" }] },
          { cap: "The judge changes one thing (smaller trees, stronger regularisation) and retries from the best attempt so far, up to three times.", hi: ["judge", "feat"], pk: [{ l: "s6", t: "smaller trees", k: "slate" }] },
          { cap: "It still can't beat naive, so the system ships the baseline and says why, instead of a model that only looked good.", hi: ["gate", "base"], pk: [{ l: "s8", t: "still loses" }], end: { id: "base", t: "SHIP BASELINE", k: "warn" } },
        ],
      },
    ],
  },

  argus: {
    id: "argus",
    title: "Argus runner fleet",
    desc: "A merge request triggers the general pipeline, which includes Argus at a pinned release; three single-job VMs share one runner token and send reports to the gate, while a designed monitor watches runner metrics.",
    nodes: [
      n("mr", 0, 0, "Merge request", "any project"),
      n("gl", 1, 0, "GitLab CE", "general pipeline"),
      n("yml", 2, 0, "integrate-argus.yml", "ref: v2.0.0", "a"),
      n("vm1", 0, 1, "Runner VM 1", "concurrent = 1"),
      n("vm2", 1, 1, "Runner VM 2", "concurrent = 1"),
      n("vm3", 2, 1, "Runner VM 3", "concurrent = 1"),
      n("gate", 1, 2, "argus-gate", "3 scanners → verdict"),
      n("mon", 3, 1, "Monitoring", "designed · alert + retry", "g"),
    ],
    links: [
      { id: "g1", pts: [[200, 72], [296, 72]], t: "MR" },
      { id: "g2", pts: [[472, 72], [568, 72]], t: "INCLUDE" },
      { id: "g3", pts: [[340, 104], [340, 160], [112, 160], [112, 216]], t: "ONE TOKEN" },
      { id: "g4", pts: [[384, 104], [384, 216]] },
      { id: "g5", pts: [[428, 104], [428, 160], [656, 160], [656, 216]] },
      { id: "g6", pts: [[112, 280], [112, 424], [296, 424]] },
      { id: "g7", pts: [[384, 280], [384, 392]], t: "REPORTS" },
      { id: "g8", pts: [[656, 280], [656, 424], [472, 424]] },
      { id: "g9", pts: [[744, 248], [840, 248]], t: "METRICS", dash: true },
    ],
    flows: [
      {
        label: "A merge request is scanned",
        verdict: "ok",
        summary: "The project's config path loads Argus at a pinned tag; any free VM takes the job; the gate decides.",
        steps: [
          { cap: "A developer opens a merge request. The project holds no Argus code: its CI configuration path points at <code>integrate-argus.yml</code>.", hi: ["mr", "gl", "yml"], pk: [{ l: "g1", t: "MR !42" }, { l: "g2", t: "include @v2.0.0", d: 900 }] },
          { cap: "All VMs share one runner token, each with its own identity and one job at a time. A free VM picks up the next job within 0–1 s.", hi: ["gl", "vm1", "vm2", "vm3"], pk: [{ l: "g3", t: "trivy" }, { l: "g4", t: "gitleaks", d: 300 }, { l: "g5", t: "opengrep", d: 600 }] },
          { cap: "Scanner reports go to the gate, which blocks only new critical findings. A missing report means “not fully evaluated”, never a silent pass.", hi: ["vm1", "vm2", "vm3", "gate"], pk: [{ l: "g6", t: "SARIF" }, { l: "g7", t: "SARIF", d: 300 }, { l: "g8", t: "SARIF", d: 600 }], end: { id: "gate", t: "✓ NO NEW CRITICALS", k: "ok" } },
        ],
      },
      {
        label: "A VM dies mid-job",
        verdict: "bad",
        summary: "Measured: the MR stays blocked for 1 h 52 min. Designed fix: alert on missing metrics, then cancel and retry in about 1–2 minutes.",
        steps: [
          { cap: "VM 3 loses power halfway through a job.", hi: ["vm3"], dead: ["vm3"], pk: [{ l: "g5", t: "opengrep" }] },
          { cap: "GitLab keeps the job “running” until its hourly sweep. Measured in the lab: the merge request stayed blocked for <b>1 h 52 min</b>.", hi: ["gl", "vm3", "mr"], dead: ["vm3"], end: { id: "mr", t: "BLOCKED 1:52:00", k: "bad" } },
          { cap: "Designed fix: each runner exposes metrics on <code>:9252</code>. When VM 3 goes silent, an alert fires, and the job is cancelled and retried through the GitLab API.", hi: ["vm3", "mon"], dead: ["vm3"], pk: [{ l: "g9", t: "no heartbeat", k: "bad" }] },
          { cap: "The retry lands on a healthy VM. Target: about <b>1–2 minutes</b> instead of two hours.", hi: ["gl", "vm1", "gate"], dead: ["vm3"], pk: [{ l: "g3", t: "retry" }, { l: "g6", t: "SARIF", d: 1400 }], end: { id: "gate", t: "✓ RECOVERED", k: "ok" } },
        ],
      },
      {
        label: "Release and roll back",
        verdict: "info",
        summary: "One `ref:` line pins every project to a release; rolling back is the same line, changed back.",
        steps: [
          { cap: "A new release is tagged <code>v2.0.0</code>, and its images carry the same tag.", hi: ["yml"] },
          { cap: "One line changes on main (<code>ref: v2.0.0</code>), and every project's next pipeline runs v2. No merge request in any project.", hi: ["yml", "gl", "mr"], pk: [{ l: "g2", t: "ref: v2.0.0", r: true, k: "slate" }] },
          { cap: "If v2 misbehaves, the same line goes back to <code>v1.0.0</code>. Nothing to redeploy; the old tag never changed.", hi: ["yml", "gl"], pk: [{ l: "g2", t: "ref: v1.0.0", r: true, k: "slate" }], end: { id: "yml", t: "↺ ONE LINE", k: "info" } },
        ],
      },
    ],
  },
};
