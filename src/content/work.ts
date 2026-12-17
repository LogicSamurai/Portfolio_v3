// Case-study content. Every claim traces to PROFILE_DOSSIER.md.
export type Result = { value: string; label: string; how: string };

export type Work = {
  slug: string;
  name: string;
  title: string;
  oneLine: string; // shown on the home page row
  keyResult: string; // short, right side of the row
  role: string;
  stack: string;
  status: string;
  problem: string[];
  built: string[];
  results: Result[];
  next: string[];
  diagram: "ncd" | "askdb" | "silverml" | "argus";
  when: string;
  color: "brick" | "slate" | "ginger" | "moss";
  highlights: string[];
  tags: string[];
};

export const work: Work[] = [
  {
    slug: "ncd-grounded-rag",
    name: "NCD chatbots",
    title: "A text-to-SQL chatbot that only uses tables that exist",
    oneLine:
      "Table-grounded retrieval for the National Cooperative Database chatbots, used by officials on the Ministry of Cooperation portal.",
    keyResult: "Live on cooperatives.gov.in",
    role: "Designed and built the grounded retrieval layer, both chat widgets, and the public chatbot's question bank",
    stack: "Python, FastAPI, Vanna, Qdrant, vLLM (gpt-oss-20b), PostgreSQL, sqlglot",
    status: "In production since 2026",
    problem: [
      "Officials ask questions like “How many dairy cooperatives are in Bihar?” over a database of 400+ tables and materialized views, split into eight subject areas.",
      "The first version fetched schema, documentation and example queries independently. The model saw table A's schema, table B's docs and table C's examples, and invented columns to fill the gaps. Worse, the same question sometimes returned different counts.",
    ],
    built: [
      "**Find the tables first.** A broad search pulls 30 examples, schema chunks and docs; every table they mention gets a rank-weighted score (0.35/rank for examples, 0.25 for schema, 0.15 for docs, plus keyword hits). No reranker model: it's arithmetic on results already in memory, so ranking adds almost no latency.",
      "**Then search only inside them.** A second Qdrant search is filtered server-side to the chosen tables, so every example the model sees is about the right data.",
      "**Tell the model exactly what exists.** A schema catalog reads Postgres's `pg_attribute`, which (unlike `information_schema`) includes materialized views: 404 objects instead of 314. The prompt lists only allowed tables, columns, joins and required filters, at temperature 0.",
      "**Check before running.** A sqlglot validator rejects unknown tables and columns, `SELECT *` and anything destructive, and sends the model a repair prompt (up to two attempts).",
      "**Embeddable widgets for both chatbots**, written in dependency-free JavaScript: one script tag, configured by `data-` attributes, with charts, CSV/PDF export, voice input and request cancellation. The public chatbot's widget is built from it.",
      "**The public chatbot's question bank**: about 1,900 question–SQL pairs written by hand, with several phrasings per query so different wordings land on the same SQL.",
    ],
    results: [
      { value: "98.7%", label: "context precision", how: "RAGAS, 75-question set on the private chatbot (74 scored)" },
      { value: "94.9%", label: "answer correctness", how: "RAGAS, same run; 65 of 75 scored, 10 couldn't be judged" },
      { value: "~1,900", label: "hand-written question–SQL pairs", how: "Counted in the public chatbot's training data" },
      { value: "2", label: "chatbots live", how: "Public on cooperatives.gov.in; private behind the officials' dashboard login" },
    ],
    next: [
      "Run the 55-question golden set against the old and new pipelines, so the improvement has a number, not just a demo.",
      "Move credentials out of config files and put authentication in front of the training endpoints.",
      "Record per-stage latency in the shadow logs to prove the “no reranker” speed claim.",
    ],
    diagram: "ncd",
    when: "Jan – May 2026",
    color: "brick",
    highlights: ["Live on cooperatives.gov.in", "98.7% context precision (RAGAS)", "~1,900 hand-written SQL pairs"],
    tags: ["RAG", "Text-to-SQL", "Qdrant", "vLLM", "Widgets"],
  },
  {
    slug: "askdb-agent",
    name: "askDB agent",
    title: "An agent that answers “why did sales drop?”, not just “what were sales?”",
    oneLine:
      "Moved askDB, a multi-tenant text-to-SQL product, from a one-shot pipeline to an agent that picks its own tools.",
    keyResult: "1 → 28 of 30 on a client eval",
    role: "Designed and built the agent layer, the forecasting and embedding services, and most of the frontend",
    stack: "PydanticAI, vLLM (Gemma, gpt-oss-20b), Qdrant, Redis, FastAPI, Next.js, Docker Compose",
    status: "Piloted with enterprise prospects, including Indian Railways (CRIS)",
    problem: [
      "A one-shot pipeline (retrieve, write SQL, run it) is fine for “top five regions by sales”. It can't answer “why did my sales in Bihar drop 20%?”, which needs several queries, a look at the results, and a decision about where to dig next.",
      "Forecasting had the same problem: no regex catches every way people say “predict”.",
    ],
    built: [
      "**An agent with eight tools**, each switched on per company and per role: semantic search, describe tables, run SQL, ask the user, root-cause analysis, alerts, notifications and forecasting.",
      "**Safe SQL by construction.** The run-SQL tool accepts a single SELECT, injects row-level security filters, takes its database connection from the server (never from the model), and returns at most 50 rows to the model.",
      "**Root-cause analysis as a sub-agent** with its own three tools and its own budget, so a deep investigation can't run up the main conversation's limits.",
      "**Clarifying questions that survive restarts.** When the agent asks the user something, the paused run is stored in Redis with a TTL, so any worker can resume it.",
      "**Live reasoning over SSE**: the UI shows each tool call and result as it happens.",
      "**Made tool calling work on self-hosted models.** gpt-oss on vLLM returns no tool calls over Chat Completions. I traced it to its Harmony format, built a Responses-API adapter, found it still unreliable for the agent, and moved the deployment to Gemma.",
      "**Around the agent:** a forecasting service on TimeCopilot (image cut from 5.4 GB to 3.3 GB), embedding and reranking moved into their own service, answers in 22 Indian languages, and a split Docker Compose setup for dev and prod.",
    ],
    results: [
      { value: "1 → 28", label: "correct answers, of 30 graded", how: "CRIS 31-question eval; fixes were domain prompt, glossary and corrected SQL examples, specific to this client" },
      { value: "8", label: "tools, gated per tenant and role", how: "In the agent registry" },
      { value: "−39%", label: "forecasting image size", how: "5.4 GB → 3.3 GB" },
      { value: "~320", label: "backend tests", how: "Nearly all written by me" },
    ],
    next: [
      "Add tracing (Langfuse or OpenTelemetry) for every tool call. Today a slow answer can't be split into retrieval time, queueing and generation.",
      "Give the agent its own GPU capacity or a request queue with priorities; latency spiked when another team's traffic shared the same vLLM server.",
      "Run the tests in CI and keep the eval sets in the repo, not on one machine.",
    ],
    diagram: "askdb",
    when: "Jun – Oct 2026",
    color: "slate",
    highlights: ["8 role-gated agent tools", "1 → 28 of 30 on a client eval", "Image cut 5.4 → 3.3 GB"],
    tags: ["Agents", "PydanticAI", "Tool calling", "SSE", "Docker"],
  },
  {
    slug: "silverml-automl",
    name: "SilverML",
    title: "An AutoML agent that knows when its model isn't good enough",
    oneLine:
      "An agentic AutoML pipeline for forecasting and tabular data, built for the company's sales and analytics products.",
    keyResult: "Ships the baseline when the model loses",
    role: "Sole engineer: design, agents, ML pipeline, UI",
    stack: "PydanticAI, self-hosted Gemma 4 31B, LightGBM, XGBoost, Optuna, statsmodels, FastAPI, Next.js",
    status: "Delivered; the product chose a lighter forecasting library instead",
    problem: [
      "The brief: upload a CSV, get a trained, explained forecast or model, with no data scientist in the loop.",
      "The hard part isn't training models; it's knowing whether the result is real. Mine wasn't, at first.",
    ],
    built: [
      "**Fifteen pipeline stages, each run by its own agent** that can only call that stage's tools, with output contracts, retries and a deterministic fallback if the model misbehaves.",
      "**A judge that backtracks.** After evaluation, an LLM judge decides whether to accept or retry, changes one setting at a time, and ships the best attempt, not the last one.",
      "**Honest evaluation.** The leaderboard once showed a model about 70% better than naive. I didn't believe it. The holdout split was moving between attempts, target encoding leaked the answer into the features, and the classification metric was optimised in the wrong direction. I froze the holdout, fixed the leak and the metric, and added a gate: beat a naive baseline by a real margin, or ship the baseline.",
      "**Model choice by measurement**: dropped gpt-oss after comparing tool-call success and decision quality against Gemma.",
    ],
    results: [
      { value: "4.2%", label: "worse than naive, caught", how: "Inventory data: cross-validation said R² 0.88; frozen holdout showed MASE 1.04 vs. yesterday's value" },
      { value: "0.898", label: "holdout R², house prices", how: "LightGBM, beat the baseline gate" },
      { value: "424", label: "tests", how: "Including leakage, holdout and metric-direction checks" },
    ],
    next: [
      "Track runs in MLflow instead of folders on disk.",
      "Run the heavy steps as background jobs; today a run holds a request open for minutes.",
      "Trim the dependency footprint. It's why the product picked a lighter library.",
    ],
    diagram: "silverml",
    when: "Jul – Sep 2026",
    color: "ginger",
    highlights: ["Caught a model 4.2% worse than naive", "15 isolated stage agents", "424 tests"],
    tags: ["AutoML", "Forecasting", "Optuna", "Gemma", "Evaluation"],
  },
  {
    slug: "argus-runner-fleet",
    name: "Argus runner fleet",
    title: "Breaking a CI runner fleet on purpose, before it goes live",
    oneLine:
      "Research and design for the runner fleet behind Argus, the company's merge-request security gate.",
    keyResult: "19 failure tests, 5 real findings",
    role: "Designed the integration pattern; built the test lab; wrote the operations handbook",
    stack: "GitLab CE, GitLab Runner, Docker-in-Docker, Bash, Python, Trivy, Gitleaks, Opengrep, Prometheus (design)",
    status: "Research complete; findings feed the rollout",
    problem: [
      "Argus scans every merge request with Trivy, Gitleaks and Opengrep and blocks new critical findings. It needs a fleet of VMs to run those jobs, and nobody knew how that fleet would fail.",
    ],
    built: [
      "**A one-setting integration.** Each project's CI configuration path points at `integrate-argus.yml` in the Argus repo, which loads the scans and then the project's own pipeline. Projects carry no Argus code and can't edit the scan out. One release tag pins every project, so rollback is a one-line change.",
      "**A fleet lab**: simulated VMs (Docker-in-Docker, each with its own runner identity) against the company's real GitLab, with 19 automated tests for routing, load and failure: power-off mid-job, runner crash, Docker crash, frozen network, revoked token, cloned VM, live resize.",
      "**A handbook** that turns every finding into a setting, a runbook or an alert, generated from the real config files so it can't drift.",
    ],
    results: [
      { value: "1 h 52 min", label: "MRs stay blocked when a VM dies mid-job", how: "Measured in the lab; designed fix (metrics → alert → cancel and retry) targets 1–2 minutes" },
      { value: "59%", label: "of jobs taken by a runner outside the fleet", how: "A colleague's PC carried the same tag. A tag isn't ownership." },
      { value: "7 vs 1", label: "verdicts on identical code", how: "One VM's stale Trivy database blocked what the others passed; fixed with a daily refresh" },
      { value: "3 m 46 s", label: "for 24 jobs on 4 slots", how: "No job ran twice across 80" },
    ],
    next: [
      "Build the monitoring and auto-recovery service that's currently designed.",
      "Repeat the failure tests several times on real VMs; each ran once on simulated ones.",
      "Move scans into a separate project so developers can't influence what runs.",
    ],
    diagram: "argus",
    when: "Dec 2026",
    color: "moss",
    highlights: ["19 failure-injection tests", "1 h 52 min outage found", "Zero-touch CI integration"],
    tags: ["DevOps", "GitLab CI", "Runners", "Docker", "Reliability"],
  },
];

export const bySlug = (slug: string) => work.find((w) => w.slug === slug);
