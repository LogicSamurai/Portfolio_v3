"use client";

import { useEffect, useRef, useState } from "react";
import s from "./ProjectDemo.module.css";

type Slug = "ncd-grounded-rag" | "askdb-agent" | "silverml-automl" | "argus-runner-fleet";

// How many steps each replay has; the last one is held, then it loops.
const STEPS: Record<Slug, number> = {
  "ncd-grounded-rag": 6,
  "askdb-agent": 8,
  "silverml-automl": 8,
  "argus-runner-fleet": 7,
};
const TICK = 1100;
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

/* ---------- NCD: chat widget answering from the right tables ---------- */
function Ncd({ i }: { i: number }) {
  const tables = [["dairy_cooperatives", 92], ["pacs_master", 61], ["district_lookup", 38]] as const;
  return (
    <>
      <Bar title="Cooperative data assistant" sub="widget" />
      <div className={s.chat}>
        {i >= 1 && <p className={`${s.user} ${s.in}`}>How many dairy cooperatives are in Bihar?</p>}
        {i >= 2 && (
          <div className={`${s.panel} ${s.in}`}>
            <p className={s.label}>Scoring tables</p>
            {tables.map(([t, v], k) => (
              <div key={t} className={s.score}>
                <code>{t}</code>
                <span className={s.track}><span style={{ width: `${v}%`, animationDelay: `${k * 120}ms` }} className={k === 0 ? s.top : ""} /></span>
              </div>
            ))}
          </div>
        )}
        {i >= 3 && (
          <pre className={`${s.sql} ${s.in}`}><code className={s.type}>SELECT COUNT(*) FROM dairy_cooperatives WHERE state = &apos;Bihar&apos;</code></pre>
        )}
        {i >= 4 && <p className={`${s.check} ${s.in}`}><Spin done={i >= 5} /> Validated: tables and columns exist</p>}
        {i >= 5 && (
          <div className={`${s.bot} ${s.in}`}>
            <p><b>Bihar has 1,284 dairy cooperatives.</b> Top districts:</p>
            <div className={s.bars}>
              {[78, 64, 52, 40, 31].map((h, k) => <span key={k} style={{ height: `${h}%`, animationDelay: `${k * 80}ms` }} />)}
            </div>
            <p className={s.actions}><span>CSV</span><span>PDF</span></p>
          </div>
        )}
      </div>
      <p className={s.note}>Illustrative replay with mock data</p>
    </>
  );
}

/* ---------- askDB: agent streaming its tool calls ---------- */
function AskDb({ i }: { i: number }) {
  const tools: [string, string, number, boolean?][] = [
    ["semantic_search", "sales, region, month", 2],
    ["describe_tables", "3 tables", 3],
    ["run_sql", "sales by district, last 2 quarters", 4],
    ["root_cause", "sub-agent", 5],
    ["run_sql", "distributor coverage", 6, true],
  ];
  return (
    <>
      <Bar title="askDB" sub="agent · streaming" />
      <div className={s.chat}>
        {i >= 1 && <p className={`${s.user} ${s.in}`}>Why did my sales in Bihar drop 20%?</p>}
        <ul className={s.trace}>
          {tools.map(([name, arg, at, nested], k) =>
            i >= at ? (
              <li key={k} className={`${s.in} ${nested ? s.nested : ""}`}>
                <Spin done={i > at} />
                <code>{name}</code>
                <span>{arg}</span>
              </li>
            ) : null,
          )}
        </ul>
        {i >= 7 && (
          <div className={`${s.bot} ${s.in}`}>
            <p><b>Most of the drop is in two districts</b> where a distributor stopped deliveries in March.</p>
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

/* ---------- SilverML: pipeline, leaderboard, honest verdict ---------- */
function SilverMl({ i }: { i: number }) {
  const stages = ["Profile data", "Engineer features", "Freeze holdout", "Train and tune", "Evaluate on holdout", "Judge"];
  const board = [["LightGBM", 1.04], ["XGBoost", 1.09], ["Naive baseline", 1.0]] as const;
  return (
    <>
      <Bar title="SilverML" sub="inventory.csv · forecast" />
      <div className={s.split}>
        <ol className={s.stages}>
          {stages.map((st, k) => (
            <li key={st} className={i > k ? s.done : i === k + 1 ? s.now : ""}>
              <Spin done={i > k + 1} /> {st}
            </li>
          ))}
        </ol>
        <div>
          {i >= 5 && (
            <div className={`${s.panel} ${s.in}`}>
              <p className={s.label}>Holdout MASE (lower is better)</p>
              {board.map(([m, v], k) => (
                <div key={m} className={s.score}>
                  <span>{m}</span>
                  <span className={s.track}><span style={{ width: `${(v / 1.15) * 100}%`, animationDelay: `${k * 120}ms` }} className={k === 2 ? s.top : ""} /></span>
                  <code>{v.toFixed(2)}</code>
                </div>
              ))}
            </div>
          )}
          {i >= 7 && (
            <div className={`${s.verdict} ${s.in}`}>
              <b>Best model is 4.2% worse than naive.</b>
              <span>Shipping the baseline instead.</span>
            </div>
          )}
        </div>
      </div>
      <p className={s.note}>Replay of a real run: inventory data, frozen holdout</p>
    </>
  );
}

/* ---------- Argus: a VM dies mid-job, the job is retried ---------- */
function Argus({ i }: { i: number }) {
  const dead = i >= 3;
  const moved = i >= 5;
  const job = (name: string, done: boolean, fail = false) => (
    <span className={`${s.job} ${s.in}`}><Spin done={done} fail={fail} />{name}</span>
  );
  return (
    <>
      <Bar title="Merge request pipeline" sub="argus security gate" />
      <div className={s.fleet}>
        <div className={s.vm}>
          <p>vm-1</p>
          {i >= 1 && job("trivy", i >= 2)}
        </div>
        <div className={`${s.vm} ${dead ? s.down : ""}`}>
          <p>vm-2 {dead && <em>powered off</em>}</p>
          {i >= 1 && !moved && job("gitleaks", false, dead)}
        </div>
        <div className={s.vm}>
          <p>vm-3</p>
          {i >= 1 && job("opengrep", i >= 2)}
          {moved && job("gitleaks · retry", i >= 6)}
        </div>
      </div>
      {i >= 4 && (
        <p className={`${s.alert} ${s.in}`}>
          {moved ? "Job cancelled and retried on vm-3" : "Alert: job stuck on an offline runner"}
        </p>
      )}
      {i >= 7 ? (
        <p className={`${s.mr} ${s.pass} ${s.in}`}>All scans passed · merge allowed</p>
      ) : (
        <p className={s.mr}>{i >= 1 ? "Scans running · merge blocked" : "Waiting for runners"}</p>
      )}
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
