"use client";

import { useEffect, useRef, useState } from "react";
import s from "./ProjectDemo.module.css";

// Product-level replays: what a user sees and gets, not how it works inside.
// All data is mock unless the case study already publishes it.

type Slug = "ncd-grounded-rag" | "askdb-agent" | "silverml-automl" | "argus-runner-fleet";

// Steps per replay; the last one is held, then it loops.
const STEPS: Record<Slug, number> = {
  "ncd-grounded-rag": 9,
  "askdb-agent": 11,
  "silverml-automl": 13,
  "argus-runner-fleet": 11,
};
const TICK = 1150;
const HOLD = 3600;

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

/* ---------- shared pieces ---------- */

function Bar({ title, tabs, active }: { title: string; tabs?: string[]; active?: number }) {
  return (
    <div className={s.bar}>
      <span className={s.dots}><i /><i /><i /></span>
      <span className={s.barTitle}>{title}</span>
      {tabs && (
        <span className={s.tabs}>
          {tabs.map((t, k) => <span key={t} className={k === active ? s.tabOn : ""}>{t}</span>)}
        </span>
      )}
    </div>
  );
}

const Spin = ({ done, fail }: { done: boolean; fail?: boolean }) => (
  <span className={`${s.state} ${fail ? s.fail : done ? s.ok : s.run}`} />
);

function Columns({ values, labels, accent = 0 }: { values: number[]; labels?: string[]; accent?: number }) {
  const max = Math.max(...values);
  return (
    <div className={s.columns}>
      {values.map((v, k) => (
        <div key={k} className={s.col}>
          <span style={{ height: `${(v / max) * 100}%`, animationDelay: `${k * 70}ms` }} className={k === accent ? s.colOn : ""} />
          {labels && <em>{labels[k]}</em>}
        </div>
      ))}
    </div>
  );
}

function Table({ head, rows, hi }: { head: string[]; rows: (string | number)[][]; hi?: number }) {
  return (
    <table className={s.table}>
      <thead><tr>{head.map((h, k) => <th key={k}>{h}</th>)}</tr></thead>
      <tbody>
        {rows.map((r, k) => (
          <tr key={k} className={`${s.in} ${k === hi ? s.rowOn : ""}`} style={{ animationDelay: `${k * 70}ms` }}>
            {r.map((c, j) => <td key={j}>{c}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

type Tone = "ok" | "bad" | "warn" | "";
type Line = [at: number, text: string, tone?: Tone];

function Log({ lines, i }: { lines: Line[]; i: number }) {
  const shown = lines.filter(([at]) => at <= i);
  return (
    <div className={s.log}>
      {shown.map(([, text, tone = ""], k) => (
        <p key={k} className={`${s.in} ${tone && s[`t_${tone}`]} ${k === shown.length - 1 ? s.latest : ""}`}>{text}</p>
      ))}
      <span className={s.cursor} />
    </div>
  );
}

/* ---------- NCD: a chat widget inside a government data portal ---------- */
function Ncd({ i }: { i: number }) {
  const view = i >= 6 ? "table" : "chart";
  return (
    <>
      <Bar title="Cooperative data portal" tabs={["Dashboard", "Reports"]} active={0} />
      <div className={s.portal}>
        <div className={s.portalSide}>
          <div className={s.kpi}><em>Cooperatives</em><b>8.2 lakh</b></div>
          <div className={s.kpi}><em>Members</em><b>29 crore</b></div>
          <div className={s.kpi}><em>Sectors</em><b>30+</b></div>
          <div className={s.ghost} />
        </div>
        <div className={s.widget}>
          <div className={s.widgetHead}><span className={s.avatar} /> Ask the database</div>
          <div className={s.chat}>
            {i < 2 && <p className={`${s.bot} ${s.in}`}>Ask anything about cooperatives, in your own words.</p>}
            {i >= 2 && <p className={`${s.user} ${s.in}`}>How many dairy cooperatives are in each district of Bihar?</p>}
            {i === 3 && <p className={`${s.thinking} ${s.in}`}><Spin done={false} /> Looking it up…</p>}
            {i >= 4 && (
              <div className={`${s.answer} ${s.in}`}>
                <p><b>1,284 dairy cooperatives across 38 districts.</b> Patna has the most.</p>
                <p className={s.seg}>
                  <span className={view === "chart" ? s.segOn : ""}>Chart</span>
                  <span className={view === "table" ? s.segOn : ""}>Table</span>
                </p>
                {i >= 5 && view === "chart" && (
                  <Columns values={[142, 118, 97, 88, 74, 61]} labels={["PAT", "MUZ", "VAI", "BEG", "GAY", "DAR"]} />
                )}
                {view === "table" && (
                  <Table head={["District", "Dairy co-ops"]} rows={[["Patna", 142], ["Muzaffarpur", 118], ["Vaishali", 97], ["Begusarai", 88]]} hi={0} />
                )}
                <p className={s.actions}>
                  <span className={i >= 7 ? s.actOn : ""}>{i >= 7 ? "PDF ready" : "PDF"}</span>
                  <span>CSV</span>
                  <span>Voice</span>
                </p>
              </div>
            )}
            {i >= 8 && (
              <p className={`${s.suggest} ${s.in}`}><span>Compare with last year</span><span>Only active ones</span></p>
            )}
          </div>
        </div>
      </div>
      <p className={s.note}>Illustrative replay with mock data</p>
    </>
  );
}

/* ---------- askDB: ask why, get an investigation, a summary, and a dashboard tile ---------- */
function AskDb({ i }: { i: number }) {
  const dash = i >= 10;
  const step = (at: number, text: string) =>
    i >= at ? <li key={text} className={s.in}><Spin done={i > at} /> {text}</li> : null;
  return (
    <>
      <Bar title="askDB" tabs={["Chat", "Dashboard"]} active={dash ? 1 : 0} />
      {!dash ? (
        <div className={s.chat}>
          {i === 0 && (
            <p className={`${s.suggest} ${s.in}`}><span>Top products this month</span><span>Why did sales drop?</span><span>Forecast next quarter</span></p>
          )}
          {i >= 1 && <p className={`${s.user} ${s.in}`}>Why did sales in Bihar drop 20% last quarter?</p>}
          <ul className={s.plan}>
            {step(2, "Reading sales for the last two quarters")}
            {step(3, "Comparing districts")}
          </ul>
          {i >= 4 && (
            <div className={`${s.bot} ${s.in}`}>
              <p>Compare against the previous quarter, or the same quarter last year?</p>
              <p className={s.options}>
                <span className={i >= 5 ? s.picked : ""}>Previous quarter</span>
                <span>Last year</span>
              </p>
            </div>
          )}
          <ul className={s.plan}>{step(6, "Checking distributors in the affected districts")}</ul>
          {i >= 7 && (
            <div className={`${s.answer} ${s.in}`}>
              <p><b>Two districts explain most of the drop.</b> A distributor in Patna and Gaya stopped deliveries in March; other districts are flat.</p>
              {i >= 8 && (
                <svg viewBox="0 0 220 56" className={s.lines}>
                  <path className={s.lineMuted} pathLength={1} d="M0 20 L44 18 L88 21 L132 19 L176 20 L220 18" />
                  <path className={s.lineHot} pathLength={1} d="M0 16 L44 15 L88 17 L132 22 L176 42 L220 45" />
                </svg>
              )}
              {i >= 9 && (
                <Table head={["District", "Q1", "Q2", "Change"]} rows={[["Patna", "₹4.1 Cr", "₹2.6 Cr", "−37%"], ["Gaya", "₹2.2 Cr", "₹1.5 Cr", "−32%"], ["Others", "₹9.8 Cr", "₹9.6 Cr", "−2%"]]} hi={0} />
              )}
            </div>
          )}
        </div>
      ) : (
        <div className={s.dash}>
          <div className={s.tile}><em>Revenue, this quarter</em><b>₹13.7 Cr</b><Columns values={[12, 14, 13, 15, 11, 9]} accent={5} /></div>
          <div className={s.tile}><em>Top products</em><Table head={["Product", "Share"]} rows={[["Cattle feed", "31%"], ["Mineral mix", "18%"]]} /></div>
          <div className={`${s.tile} ${s.tileNew} ${s.in}`}>
            <em>Bihar drop: root cause</em>
            <b>Patna and Gaya · a distributor stopped deliveries in March</b>
            <div className={s.tileRow}>
              <svg viewBox="0 0 220 56" className={s.lines}>
                <path className={s.lineMuted} pathLength={1} d="M0 20 L44 18 L88 21 L132 19 L176 20 L220 18" />
                <path className={s.lineHot} pathLength={1} d="M0 16 L44 15 L88 17 L132 22 L176 42 L220 45" />
              </svg>
              <Table head={["District", "Change"]} rows={[["Patna", "−37%"], ["Gaya", "−32%"], ["Others", "−2%"]]} hi={0} />
            </div>
            <span className={s.pin}>Pinned from chat · refreshes daily</span>
          </div>
        </div>
      )}
      <p className={s.note}>Illustrative replay with mock data</p>
    </>
  );
}

/* ---------- SilverML: upload a CSV, watch it train, get an honest recommendation ---------- */
const ML_LOG: Line[] = [
  [2, "Understanding the data: daily stock, 14 columns"],
  [3, "Holding back the latest weeks to test honestly", "ok"],
  [4, "Building features from past values"],
  [5, "Training attempt 1…"],
  [6, "Attempt 1 is 4.2% worse than a simple baseline", "bad"],
  [7, "Trying again, changing one setting", "warn"],
  [8, "Attempt 2 is worse. Going back to attempt 1", "warn"],
  [9, "Attempt 3 is still worse than the baseline", "bad"],
  [10, "No model beats the baseline. Recommending it", "ok"],
];
const ML_STAGES: [string, number, number][] = [["Understand", 2, 2], ["Test set", 3, 3], ["Features", 4, 4], ["Train", 5, 9], ["Judge", 6, 10]];
const ML_ATTEMPTS: [number, string, string][] = [[5, "Attempt 1", "−4.2%"], [7, "Attempt 2", "−7.1%"], [9, "Attempt 3", "−5.5%"]];

function SilverMl({ i }: { i: number }) {
  const view = i >= 11 ? 2 : i >= 2 ? 1 : 0;
  return (
    <>
      <Bar title="SilverML" tabs={["Data", "Training", "Results"]} active={view} />
      {view === 0 && (
        <div className={s.pad}>
          {i === 0 ? (
            <div className={`${s.drop} ${s.in}`}>Drop a CSV to forecast<span>or pick a sample dataset</span></div>
          ) : (
            <div className={s.in}>
              <p className={s.file}><b>inventory.csv</b> · 14 columns · daily</p>
              <Table head={["date", "product", "region", "stock"]} rows={[["2026-05-01", "Feed A", "North", 412], ["2026-05-02", "Feed A", "North", 398], ["2026-05-03", "Feed A", "North", 405]]} />
              <p className={s.target}>Forecast <b>stock</b>, 4 weeks ahead</p>
            </div>
          )}
        </div>
      )}
      {view === 1 && (
        <div className={s.train}>
          <div className={s.attempts}>
            {ML_ATTEMPTS.map(([at, n, v]) =>
              i >= at ? (
                <span key={n} className={`${s.attempt} ${s.in} ${i >= 8 && n === "Attempt 1" ? s.best : ""}`}>
                  {n} <code>{v}</code>
                </span>
              ) : null,
            )}
            {i === 8 && <span className={`${s.backtrack} ${s.in}`}>↩ back to attempt 1</span>}
          </div>
          <div className={s.split}>
            <ol className={s.stages}>
              {ML_STAGES.map(([st, a, b]) => (
                <li key={st} className={i > b ? s.done : i >= a ? s.now : ""}><Spin done={i > b} /> {st}</li>
              ))}
            </ol>
            <Log lines={ML_LOG} i={i} />
          </div>
        </div>
      )}
      {view === 2 && (
        <div className={s.results}>
          <div className={s.in}>
            <p className={s.label}>Forecast, next 4 weeks</p>
            <svg viewBox="0 0 220 70" className={s.forecast}>
              <path className={s.hist} d="M0 40 L20 34 L40 38 L60 30 L80 36 L100 28 L120 33 L140 30" />
              <path className={s.band} d="M140 30 L220 20 L220 44 Z" />
              <path className={s.base} pathLength={1} d="M140 30 L160 31 L180 30 L200 32 L220 31" />
              <line x1="140" y1="4" x2="140" y2="66" className={s.today} />
            </svg>
          </div>
          <div className={s.in} style={{ animationDelay: "120ms" }}>
            <Table head={["Model", "Compared with baseline", "Status"]} rows={[["Baseline", "—", "Shipped"], ["Attempt 1 (best)", "4.2% worse", "Rejected"], ["Attempt 3", "5.5% worse", "Rejected"], ["Attempt 2", "7.1% worse", "Rejected"]]} hi={0} />
          </div>
          {i >= 12 && (
            <div className={`${s.verdict} ${s.in}`}>
              <b>Recommendation: use the baseline.</b>
              <span>None of the trained models beat it on data they hadn&apos;t seen.</span>
            </div>
          )}
        </div>
      )}
      <p className={s.note}>Replay of a real run; attempts 2 and 3 illustrative</p>
    </>
  );
}

/* ---------- Argus: a security gate on every merge request, kept up by a runner fleet ---------- */
function Argus({ i }: { i: number }) {
  const down = i >= 4;
  const scan = (name: string, at: number, doneAt: number, where: string) => (
    <li key={name} className={i >= at ? s.in : s.idle}>
      <Spin done={i >= doneAt} fail={name === "Secrets" && i >= 4 && i < 6} />
      <b>{name}</b>
      <span>{i < at ? "queued" : i >= doneAt ? "passed" : where}</span>
    </li>
  );
  return (
    <>
      <Bar title="Merge request: Add payment export" tabs={["Overview", "Security"]} active={1} />
      <div className={s.mr}>
        <div className={s.gate}>
          <p className={s.label}>Security gate</p>
          <ul className={s.scans}>
            {scan("Dependencies", 1, 3, "on runner 1")}
            {scan("Secrets", 1, 7, i >= 6 ? "on runner 3" : i >= 4 ? "runner offline" : "on runner 2")}
            {scan("Code patterns", 1, 3, "on runner 3")}
          </ul>
          {i >= 5 && i < 8 && <p className={`${s.banner} ${s.in}`}>Runner 2 went offline. Job moved to runner 3.</p>}
          {i >= 8 && (
            <div className={s.in}>
              <Table head={["Severity", "New", "Existing"]} rows={[["Critical", 0, 0], ["High", 0, 1], ["Low", 0, 3]]} />
            </div>
          )}
          <p className={`${s.merge} ${i >= 9 ? s.mergeOn : ""}`}>{i >= 9 ? "Merge" : "Merge blocked until scans pass"}</p>
        </div>
        <div className={s.fleetSide}>
          <p className={s.label}>Runner fleet</p>
          {["Runner 1", "Runner 2", "Runner 3"].map((r, k) => (
            <p key={r} className={`${s.runner} ${k === 1 && down ? s.runnerDown : ""}`}>
              <span /> {r} <em>{k === 1 && down ? "offline" : i >= 1 && i < 8 ? "busy" : "idle"}</em>
            </p>
          ))}
          {i >= 10 && <div className={`${s.kpi} ${s.in}`}><em>Avg. wait</em><b>14 s</b></div>}
        </div>
      </div>
      <p className={s.note}>Lab replay; automatic recovery is the designed fix</p>
    </>
  );
}

const VIEWS: Record<Slug, (p: { i: number }) => React.ReactNode> = {
  "ncd-grounded-rag": Ncd,
  "askdb-agent": AskDb,
  "silverml-automl": SilverMl,
  "argus-runner-fleet": Argus,
};
