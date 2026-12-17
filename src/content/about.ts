// Experience, education and background. Sources: résumé + PROFILE_DOSSIER.md.
export type Milestone = {
  when: string;
  title: string;
  org: string;
  kind: "work" | "education" | "hackathon";
  summary: string; // shown in the overview timeline
  points?: string[]; // shown on /about
  projects?: { when: string; name: string; slug: string; color: string; note: string }[];
};

export const timeline: Milestone[] = [
  {
    when: "2026 – present",
    title: "AI/ML engineer",
    org: "Silver Touch Technologies",
    kind: "work",
    summary: "LLM systems, retrieval and agents for government and enterprise data products, plus CI infrastructure research.",
    points: [
      "Built table-grounded text-to-SQL retrieval and both chat widgets for the National Cooperative Database chatbots, now live on the Ministry of Cooperation portal.",
      "Designed and built the agent layer of askDB: eight role-gated tools, a root-cause sub-agent, resumable clarifications and live streaming, on self-hosted LLMs.",
      "Built SilverML, an agentic AutoML pipeline with honest holdout evaluation that ships a baseline when a model can't beat it.",
      "Researched the Argus CI runner fleet: a zero-touch integration pattern, 19 failure-injection tests and an operations handbook.",
    ],
    projects: [
      { when: "Dec 2026", name: "Argus runner fleet", slug: "argus-runner-fleet", color: "moss", note: "CI fleet research and test lab" },
      { when: "Jun – Oct 2026", name: "askDB agent", slug: "askdb-agent", color: "slate", note: "Agent layer, forecasting and embedding services" },
      { when: "Jul – Sep 2026", name: "SilverML", slug: "silverml-automl", color: "ginger", note: "Agentic AutoML, end to end" },
      { when: "Jan – May 2026", name: "NCD chatbots", slug: "ncd-grounded-rag", color: "brick", note: "Grounded text-to-SQL, widgets, question bank" },
    ],
  },
  {
    when: "2021 – 2025",
    title: "Bachelor of Computer Technology",
    org: "Ganpat University",
    kind: "education",
    summary: "Coursework in data structures and algorithms, database management systems, Java and Node.js.",
    points: [
      "Relevant coursework: Data Structures and Algorithms, Database Management Systems, Java, Node.js.",
      "Active member of Google Developer Student Clubs (GDSC): community events, workshops and hackathons.",
    ],
  },
  {
    when: "Feb 2023",
    title: "Backend developer",
    org: "Student Startup and Innovation Policy (SSIP) Hackathon",
    kind: "hackathon",
    summary: "Backend for a sports-management mobile app, including a secure OTP sign-in and recovery flow.",
    points: [
      "Built the backend for a sports-management mobile application in Node.js.",
      "Designed OTP generation, validation and expiry for sign-in and password recovery.",
      "Delivered OTPs by email (Nodemailer) and SMS (Twilio).",
      "Simplified the login and password-reset flows.",
    ],
  },
  {
    when: "2021",
    title: "Higher Secondary Certificate",
    org: "Shri J.B. Shah English Medium School",
    kind: "education",
    summary: "Higher secondary education.",
  },
];

export const earlierProjects = [
  {
    name: "Student Corner",
    stack: "Node.js, EJS, MySQL, CSS",
    body: "A full-stack web app that connects students with events, hackathons and scholarships, with notifications for upcoming opportunities and a REST API behind it.",
  },
  {
    name: "Dynamic portfolio website",
    stack: "React, Framer Motion",
    body: "A responsive personal portfolio with animated transitions: the predecessor of this site.",
  },
];

export const skills = [
  { area: "LLM systems", color: "brick", items: ["vLLM", "gpt-oss-20b", "Gemma", "PydanticAI", "Tool calling", "Vanna", "RAGAS", "SSE streaming"] },
  { area: "Retrieval", color: "slate", items: ["Qdrant", "Payload filters", "bge / MiniLM embeddings", "BM25", "Cross-encoders"] },
  { area: "Data and ML", color: "ginger", items: ["PostgreSQL", "MySQL", "sqlglot", "Hasura", "Redis", "LightGBM", "XGBoost", "Optuna"] },
  { area: "Platform", color: "moss", items: ["Docker", "Compose", "GitLab CI", "GitLab Runner", "FastAPI", "Celery", "Prometheus"] },
  { area: "Languages and web", color: "rose", items: ["Python", "JavaScript", "TypeScript", "Java", "React", "Next.js", "Node.js", "HTML", "CSS"] },
];

export const principles = [
  {
    color: "brick",
    title: "Narrow the model's world before it writes",
    body: "Most wrong SQL comes from a model guessing at a schema it can't see. I decide which tables matter first, then show the model only those, with every real column and required filter.",
  },
  {
    color: "ginger",
    title: "Assume my own numbers are wrong",
    body: "When my AutoML agent reported a model 70% better than naive, I went looking for the bug. There were three. Now the system ships a plain baseline when a model can't beat it.",
  },
  {
    color: "moss",
    title: "Break it on purpose, before users do",
    body: "Before our CI runner fleet went live, I powered off VMs mid-job, crashed Docker and revoked tokens, and wrote down what each failure did and the setting that fixes it.",
  },
];

export const beyond = [
  { title: "Google Developer Student Clubs", body: "Workshops, community events and hackathons through university." },
  { title: "Chess", body: "Regular online games, for strategic thinking, problem-solving and decisions under pressure." },
];
