"use client";

import { useEffect, useRef, useState } from "react";
import s from "./ProjectDemo.module.css";

type Slug = "ncd-grounded-rag" | "askdb-agent" | "silverml-automl" | "argus-runner-fleet";

// How many steps each replay has; the last one is held, then it loops.
const STEPS: Record<Slug, number> = {
  "ncd-grounded-rag": 8,
  "askdb-agent": 10,
  "silverml-automl": 15,
  "argus-runner-fleet": 10,
};
const TICK = 1000;
const HOLD = 3200;

// Survives client navigation, so the case page picks up where the card was.
const progress = new Map<string, number>();

export default function ProjectDemo({ slug, size = "card" }: { slug: string; size?: "card" | "hero" }) {
  const last = STEPS[slug as Slug] ?? 0;
  const [i, setI] = useState(() => progress.get(slug) ?? 0);
  const [live, setLive] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setI(last); return; }
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { threshold: 0.25 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, [last]);

  useEffect(() => {
    if (!live) return;
    const t = setTimeout(() => setI((n) => (n >= last ? 0 : n + 1)), i >= last ? HOLD : TICK);
    progress.set(slug, i);
    return () => clearTimeout(t);
  }, [i, live, last, slug]);

  const View = VIEWS[slug as Slug];
  if (!View) return null;
  return (
    <div ref={ref} className={`${s.window} ${size === "hero" ? s.hero : s.card}`} aria-hidden="true">
      <View i={i} />
    </div>
  );
}

const Bar = ({ title, sub }: { title: string; sub?: string }) => (
  <div className={s.bar}>
    <span className={s.dots}><i /><i /><i /></span>
    <span className={s.barTitle}>{title}</span>
    {sub && <span className={s.barSub}>{sub}</span>}
  </div>
);

const Spin = ({ done, fail }: { done: boolean; fail?: boolean }) => (
  <span className={`${s.state} ${fail ? s.fail : done ? s.ok : s.run}`} />
);

type Tone = "ok" | "bad" | "warn" | "";
type Line = [at: number, tag: string, text: string, tone?: Tone];

// A live log: lines appear at their step, newest at the bottom.
function Log({ lines, i, className = "" }: { lines: Line[]; i: number; className?: string }) {
  return (
    <div className={`${s.log} ${className}`}>
      {lines.filter(([at]) => at <= i).map(([at, tag, text, tone = ""], k, arr) => (
        <p key={k} className={`${s.in} ${tone && s[`t_${tone}`]} ${k === arr.length - 1 ? s.latest : ""}`}>
          <span className={s.tag}>{tag}</span> {text}
        </p>
      ))}
      {i > 0 && <span className={s.cursor} />}
    </div>
  );
}

/* ---------- NCD: route, score tables, write SQL, catch an invented column, repair, answer ---------- */
function Ncd({ i }: { i: number }) {
  const tables = [["dairy_cooperatives", 92], ["pacs_master", 61], ["district_lookup", 38]] as const;
  return (
    <>
      <Bar title="Cooperative data assistant" sub="widget" />
      <div className={s.chat}>
        {i >= 1 && <p className={`${s.user} ${s.in}`}>How many dairy cooperatives are in Bihar?</p>}
        {i >= 2 && (
          <p className={`${s.meta} ${s.in}`}>
            <Spin done={i > 2} /> Module router: <b>Dairy</b> <span>(1 of 8 subject areas)</span>
          </p>
        )}
        {i >= 2 && (
          <div className={`${s.panel} ${s.in}`}>
            <p className={s.label}>Scoring tables from a broad search</p>
            {tables.map(([t, v], k) => (
              <div key={t} className={s.score}>
                <code>{t}</code>
                <span className={s.track}><span style={{ width: `${v}%`, animationDelay: `${k * 120}ms` }} className={k === 0 ? s.top : ""} /></span>
                <code>{(v / 100).toFixed(2)}</code>
              </div>
            ))}
          </div>
        )}
        {i >= 3 && (
          <pre className={`${s.sql} ${s.in} ${i >= 4 ? s.struck : ""}`}>
            <code className={s.type}>SELECT SUM(dairy_count) FROM dairy_cooperatives WHERE state = &apos;Bihar&apos;</code>
          </pre>
        )}
        {i >= 4 && (
          <p className={`${s.meta} ${s.bad} ${s.in}`}>
            <Spin done fail /> Validator: unknown column <code>dairy_count</code>. Repair prompt 1 of 2
          </p>
        )}
        {i >= 5 && (
          <pre className={`${s.sql} ${s.in}`}>
            <code className={s.type}>SELECT COUNT(*) FROM dairy_cooperatives WHERE state = &apos;Bihar&apos;</code>
          </pre>
        )}
        {i >= 6 && (
          <p className={`${s.meta} ${s.in}`}>
            <Spin done={i > 6} /> Validated: every table and column exists · temperature 0
          </p>
        )}
        {i >= 7 && (
          <div className={`${s.bot} ${s.in}`}>
            <p><b>Bihar has 1,284 dairy cooperatives.</b> Top districts:</p>
            <div className={s.bars}>
              {[78, 64, 52, 40, 31].map((h, k) => <span key={k} style={{ height: `${h}%`, animationDelay: `${k * 80}ms` }} />)}
            </div>
            <p className={s.actions}><span>CSV</span><span>PDF</span><span>Ask a follow-up</span></p>
          </div>
        )}
      </div>
      <p className={s.note}>Illustrative replay with mock data</p>
    </>
  );
}

/* ---------- askDB: tools stream in, the agent asks a question, a sub-agent digs ---------- */
function AskDb({ i }: { i: number }) {
  const tool = (at: number, name: string, arg: string, nested = false) =>
    i >= at ? (
      <li key={`${name}${at}`} className={`${s.in} ${nested ? s.nested : ""}`}>
        <Spin done={i > at} />
        <code>{name}</code>
        <span>{arg}</span>
      </li>
    ) : null;
  return (
    <>
      <Bar title="askDB" sub={i >= 1 && i < 9 ? "agent · thinking" : "agent"} />
      <div className={s.chat}>
        {i >= 1 && <p className={`${s.user} ${s.in}`}>Why did my sales in Bihar drop 20%?</p>}
        <ul className={s.trace}>
          {tool(2, "semantic_search", "sales, region, month")}
          {tool(3, "describe_tables", "sales_orders, distributors, districts")}
        </ul>
        {i >= 4 && (
          <div className={`${s.bot} ${s.in}`}>
            <p><code className={s.toolName}>ask_user</code> Compare against which period?</p>
            <p className={s.options}>
              <span className={i >= 5 ? s.picked : ""}>Last quarter</span>
              <span>Last year</span>
            </p>
          </div>
        )}
        {i >= 5 && <p className={`${s.meta} ${s.in}`}><Spin done /> Paused run restored from Redis, resuming</p>}
        <ul className={s.trace}>
          {tool(6, "run_sql", "sales by district, Q1 vs Q2")}
          {tool(7, "root_cause", "sub-agent · own budget, 3 tools")}
          {tool(7, "run_sql", "distributor coverage by district", true)}
          {tool(8, "run_sql", "orders per distributor, weekly", true)}
        </ul>
        {i >= 9 && (
          <div className={`${s.bot} ${s.in}`}>
            <p><b>Most of the drop is in two districts</b> where a distributor stopped deliveries in March. Other districts are flat.</p>
            <svg viewBox="0 0 200 44" className={s.spark}>
              <path pathLength={1} d="M0 14 L30 12 L60 15 L90 13 L120 18 L150 34 L180 38 L200 37" />
            </svg>
          </div>
        )}
      </div>
      <p className={s.note}>Illustrative replay with mock data</p>
    </>
  );
}

/* ---------- SilverML: stage agents, live logs, a judge that backtracks, an honest gate ---------- */
const ML_STAGES: [string, number, number][] = [
  ["Profile data", 1, 1],
  ["Freeze holdout", 2, 2],
  ["Engineer features", 3, 3],
  ["Train and tune", 4, 4],
  ["Evaluate", 5, 11],
  ["Judge", 8, 12],
  ["Baseline gate", 13, 14],
];
const ML_LOG: Line[] = [
  [1, "profile", "StockBalance · daily series · target stock_balance"],
  [2, "split", "3-way holdout frozen: train / valid / test", "ok"],
  [3, "features", "lags, rolling means, fold-safe target encoding"],
  [4, "train", "Optuna · XGBoost, LightGBM, Ridge, ETS"],
  [5, "eval", "attempt 1 · XGBoost · CV R² 0.882"],
  [6, "eval", "holdout R² 0.690 · lag-1 persistence 0.675"],
  [7, "gate", "MASE vs naive 1.042 → 4.2% worse", "bad"],
  [8, "judge", "reject · retry 1/3 · change one setting: lag window", "warn"],
  [9, "eval", "attempt 2 · MASE 1.071 · worse than attempt 1", "bad"],
  [10, "judge", "backtrack to attempt 1 · retry 2/3 · model family", "warn"],
  [11, "eval", "attempt 3 · MASE 1.055 · still above 1.0", "bad"],
  [12, "judge", "best attempt = 1, not the last one", "ok"],
  [13, "gate", "beats_holdout_baseline = False", "bad"],
  [14, "report", "shipping the lag-1 persistence baseline", "ok"],
];
function SilverMl({ i }: { i: number }) {
  const attempts = [[5, "1", "1.042"], [9, "2", "1.071"], [11, "3", "1.055"]] as const;
  const current = i >= 11 ? "3" : i >= 9 ? "2" : "1";
  return (
    <>
      <Bar title="SilverML" sub="inventory.csv · forecast" />
      <div className={s.attempts}>
        <span className={s.label}>Attempts</span>
        {attempts.map(([at, n, mase]) =>
          i >= at ? (
            <span key={n} className={`${s.attempt} ${s.in} ${i >= 12 && n === "1" ? s.best : ""} ${i < 12 && current === n ? s.current : ""}`}>
              #{n} <code>{mase}</code>{i >= 12 && n === "1" && <b>best</b>}
            </span>
          ) : null,
        )}
        {i >= 10 && i < 12 && <span className={`${s.backtrack} ${s.in}`}>↩ backtracked to #1</span>}
      </div>
      <div className={s.split}>
        <ol className={s.stages}>
          {ML_STAGES.map(([st, a, b]) => (
            <li key={st} className={i > b ? s.done : i >= a ? s.now : ""}>
              <Spin done={i > b} /> {st}
            </li>
          ))}
        </ol>
        <Log lines={ML_LOG} i={i} />
      </div>
      {i >= 15 ? (
        <div className={`${s.verdict} ${s.in}`}>
          <b>Best model is 4.2% worse than naive.</b> <span>Shipping the baseline instead.</span>
        </div>
      ) : (
        <p className={s.note}>Replay of a real run; retry settings illustrative</p>
      )}
    </>
  );
}

/* ---------- Argus: a VM dies mid-job; measured outage vs the designed recovery ---------- */
const ARGUS_LOG: Line[] = [
  [1, "gitlab", "pipeline #142 · 3 scan jobs queued"],
  [2, "runner", "picked up by vm-1, vm-2, vm-3"],
  [3, "trivy", "0 new critical findings", "ok"],
  [4, "vm-2", "heartbeat lost mid-job", "bad"],
  [5, "gitlab", "gitleaks still 'running' on an offline runner", "warn"],
  [6, "lab", "unrecovered, the MR stays blocked 1 h 52 min", "bad"],
  [7, "monitor", "alert → cancel job → retry", "warn"],
  [8, "runner", "gitleaks retried on vm-3"],
  [9, "gitleaks", "0 secrets found", "ok"],
];
function Argus({ i }: { i: number }) {
  const dead = i >= 4;
  const moved = i >= 8;
  const job = (name: string, done: boolean, fail = false) => (
    <span className={`${s.job} ${s.in}`}><Spin done={done} fail={fail} />{name}</span>
  );
  const stuck = i >= 5 && i < 8 ? ["0:30", "0:58", "1:24"][i - 5] : null;
  return (
    <>
      <Bar title="Merge request pipeline" sub="argus security gate" />
      <div className={s.fleet}>
        <div className={s.vm}>
          <p>vm-1</p>
          {i >= 2 && job("trivy", i >= 3)}
        </div>
        <div className={`${s.vm} ${dead ? s.down : ""}`}>
          <p>vm-2 {dead && <em>powered off</em>}</p>
          {i >= 2 && !moved && job(stuck ? `gitleaks · stuck ${stuck}` : "gitleaks", false, dead)}
        </div>
        <div className={s.vm}>
          <p>vm-3</p>
          {i >= 2 && job("opengrep", i >= 3)}
          {moved && job("gitleaks · retry", i >= 9)}
        </div>
      </div>
      {i >= 10 ? (
        <p className={`${s.mr} ${s.pass} ${s.in}`}>All scans passed · merge allowed</p>
      ) : (
        <p className={s.mr}>{i >= 1 ? "Scans running · merge blocked" : "Waiting for runners"}</p>
      )}
      <Log lines={ARGUS_LOG} i={i} className={s.logStrip} />
      <p className={s.note}>Lab replay; the recovery step is the designed fix</p>
    </>
  );
}

const VIEWS: Record<Slug, (p: { i: number }) => React.ReactNode> = {
  "ncd-grounded-rag": Ncd,
  "askdb-agent": AskDb,
  "silverml-automl": SilverMl,
  "argus-runner-fleet": Argus,
};
