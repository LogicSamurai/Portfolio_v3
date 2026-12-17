import Link from "next/link";
import HeroArt from "@/components/HeroArt";
import Systems from "@/components/Systems";
import { site } from "@/content/site";
import { work } from "@/content/work";
import s from "./page.module.css";

// newest first
const timeline = ["argus-runner-fleet", "askdb-agent", "silverml-automl", "ncd-grounded-rag"].map(
  (slug) => work.find((w) => w.slug === slug)!,
);

const principles = [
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

const toolkit = [
  { area: "LLM systems", color: "brick", items: ["vLLM", "gpt-oss-20b", "Gemma", "PydanticAI", "Tool calling", "Vanna", "RAGAS", "SSE streaming"] },
  { area: "Retrieval", color: "slate", items: ["Qdrant", "Payload filters", "bge / MiniLM embeddings", "BM25", "Cross-encoders"] },
  { area: "Data and ML", color: "ginger", items: ["PostgreSQL", "sqlglot", "Hasura", "Redis", "LightGBM", "XGBoost", "Optuna", "Time-series CV"] },
  { area: "Platform", color: "moss", items: ["Docker", "Compose", "GitLab CI", "GitLab Runner", "FastAPI", "Celery", "Next.js", "Prometheus"] },
];

export default function Home() {
  return (
    <>
      {/* ---------- hero ---------- */}
      <section className={`container ${s.hero}`}>
        <div className={s.petals} aria-hidden="true">
          {Array.from({ length: 10 }, (_, i) => <span key={i} />)}
        </div>
        <div className={s.heroText}>
          <p className={s.meta}>
            {site.role} at {site.company}
          </p>
          <h1>{site.name}</h1>
          <p className={s.lede}>I build LLM systems that answer from your data, not from memory.</p>
          <p className={s.intro}>
            Grounded text-to-SQL on a national government portal, a tool-using agent for an enterprise analytics product,
            an AutoML pipeline that refuses to ship a model it can&apos;t trust, and the CI fleet research behind our
            security gate.
          </p>
          <div className={s.actions}>
            <a href="#work" className={s.primary}>See my work</a>
            <a href="#systems" className={s.secondary}>Watch the systems run</a>
            {site.resume && <a href={site.resume} className={s.secondary}>Résumé</a>}
          </div>
        </div>
        <HeroArt />
      </section>

      {/* ---------- work timeline ---------- */}
      <section id="work" className="container section">
        <div className="section-head">
          <h2>Work</h2>
          <p>Four systems from 2026, newest first. Each links to a case study with its architecture, results and what I&apos;d do next.</p>
        </div>

        <ol className={s.timeline}>
          {timeline.map((w) => (
            <li key={w.slug} className={s.entry} data-color={w.color}>
              <div className={s.when}>
                <span>{w.when}</span>
              </div>
              <div className={s.rail} aria-hidden="true"><span className={`${s.dot} snowcap`} /></div>
              <article className={s.card}>
                <div className={s.cardHead}>
                  <p className={s.project}>{w.name}</p>
                  <p className={s.status}>{w.status}</p>
                </div>
                <h3>
                  <Link href={`/work/${w.slug}`} className={s.cardLink}>{w.title}</Link>
                </h3>
                <p className={s.oneLine}>{w.oneLine}</p>
                <ul className={s.highlights}>
                  {w.highlights.map((h) => <li key={h}>{h}</li>)}
                </ul>
                <div className={s.cardFoot}>
                  <ul className={s.tags} aria-label="Topics">
                    {w.tags.map((t) => <li key={t} className="chip">{t}</li>)}
                  </ul>
                  <span className={s.read} aria-hidden="true">Read the case study ›</span>
                </div>
              </article>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------- systems ---------- */}
      <section id="systems" className="container section">
        <div className="section-head">
          <h2>Inside the systems</h2>
          <p>Animated architecture for each project. Pick a system, then a scenario. Every diagram also shows what happens when something goes wrong.</p>
        </div>
        <Systems items={work.map(({ slug, name, diagram, color }) => ({ slug, name, diagram, color }))} />
      </section>

      {/* ---------- about ---------- */}
      <section id="about" className="container section">
        <div className="section-head">
          <h2>How I work</h2>
          <p>Three habits that show up in every project above.</p>
        </div>
        <div className={s.principles}>
          {principles.map((p) => (
            <div key={p.title} className={s.principle} data-color={p.color}>
              <span className={s.tile} aria-hidden="true" />
              <h3>{p.title}</h3>
              <p>{p.body}</p>
            </div>
          ))}
        </div>

        <div className={s.split}>
          <div>
            <h3 className={s.subhead}>Experience</h3>
            <div className={s.job}>
              <p className={s.jobRole}>{site.role}</p>
              <p className="muted">{site.company} · 2026 – present</p>
              <ul className={s.jobList}>
                {[...timeline].reverse().map((w) => (
                  <li key={w.slug} data-color={w.color}>
                    <span className={s.jobWhen}>{w.when}</span>
                    <Link href={`/work/${w.slug}`}>{w.name}</Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div>
            <h3 className={s.subhead}>Toolkit</h3>
            <div className={s.toolkit}>
              {toolkit.map((t) => (
                <div key={t.area} data-color={t.color}>
                  <p className={s.area}>{t.area}</p>
                  <ul className={s.toolChips}>
                    {t.items.map((i) => <li key={i}>{i}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- contact ---------- */}
      <section id="contact" className="container section">
        <div className={`${s.evening} snowcap`}>
          <div className={s.lamp} aria-hidden="true" />
          <h2>Let&apos;s talk about your data problem.</h2>
          <p>
            Hiring for AI/ML or platform work? I&apos;m happy to walk you through any of these systems, including the parts
            that didn&apos;t work the first time.
          </p>
          <ul className={s.links}>
            {site.email && <li><a href={`mailto:${site.email}`}>{site.email}</a></li>}
            {site.linkedin && <li><a href={site.linkedin}>LinkedIn</a></li>}
            {site.github && <li><a href={site.github}>GitHub</a></li>}
            {site.resume && <li><a href={site.resume}>Résumé (PDF)</a></li>}
          </ul>
        </div>
      </section>
    </>
  );
}
