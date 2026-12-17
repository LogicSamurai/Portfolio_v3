import Image from "next/image";
import Link from "next/link";
import Flow from "@/components/Flow";
import { scenes } from "@/content/diagrams";
import { site } from "@/content/site";
import { work } from "@/content/work";
import s from "./page.module.css";

const principles = [
  {
    title: "Narrow the model's world before it writes",
    body: "Most wrong SQL comes from a model guessing at a schema it can't see. I decide which tables matter first, then show the model only those, with every real column and required filter.",
  },
  {
    title: "Assume my own numbers are wrong",
    body: "When my AutoML agent reported a model 70% better than naive, I went looking for the bug. There were three. Now the system ships a plain baseline when a model can't beat it.",
  },
  {
    title: "Break it on purpose, before users do",
    body: "Before our CI runner fleet went live, I powered off VMs mid-job, crashed Docker and revoked tokens, and wrote down what each failure did and the setting that fixes it.",
  },
];

const timeline = [
  { when: "Jan – May 2026", what: "NCD chatbots", note: "Grounded text-to-SQL, chat widgets, the public question bank" },
  { when: "Jun – Oct 2026", what: "askDB", note: "Agent layer, forecasting and embedding services, frontend" },
  { when: "Jul – Sep 2026", what: "SilverML", note: "Agentic AutoML, end to end" },
  { when: "Dec 2026", what: "Argus", note: "Runner-fleet research, test lab and handbook" },
];

const toolkit = [
  { area: "LLM systems", items: "Self-hosted models on vLLM (gpt-oss-20b, Gemma), PydanticAI agents, tool calling, Vanna, RAGAS, SSE streaming" },
  { area: "Retrieval", items: "Qdrant with payload filters, bge and MiniLM embeddings, BM25, cross-encoder reranking" },
  { area: "Data and ML", items: "PostgreSQL, sqlglot, Hasura, Redis, LightGBM, XGBoost, Optuna, time-series validation" },
  { area: "Platform", items: "Docker and Compose, GitLab CI and runners, FastAPI, Celery, Next.js, Prometheus (design)" },
];

export default function Home() {
  return (
    <>
      <section className={`wrap ${s.hero}`}>
        <div className={s.petals} aria-hidden="true">
          {Array.from({ length: 9 }, (_, i) => <span key={i} />)}
        </div>
        <div className={`${s.window} snowcap`}>
          <Image src="/guru.png" alt="Illustrated portrait of Guru Patel wearing orange sunglasses and headphones" width={220} height={220} priority />
        </div>
        <div>
          <h1>{site.name}</h1>
          <p className={s.lede}>I build LLM systems that answer from your data, not from memory.</p>
          <p className={s.intro}>
            AI/ML engineer at {site.company}. I&apos;ve shipped a text-to-SQL chatbot on India&apos;s national cooperatives
            portal, built a tool-using agent for an enterprise analytics product, and stress-tested the CI fleet behind our
            security gate.
          </p>
          <div className={s.actions}>
            <a href="#work" className={s.primary}>See my work</a>
            {site.email && <a href={`mailto:${site.email}`} className={s.secondary}>Email me</a>}
            {site.resume && <a href={site.resume} className={s.secondary}>Résumé (PDF)</a>}
          </div>
        </div>
      </section>

      <section id="work" className="wrap section">
        <h2>Selected work</h2>
        <ul className={s.rows}>
          {work.map((w) => (
            <li key={w.slug}>
              <Link href={`/work/${w.slug}`} className={s.row}>
                <span className={s.rowName}>{w.name}</span>
                <span className={s.rowLine}>{w.oneLine}</span>
                <span className={s.rowResult}>{w.keyResult}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap-wide section" aria-labelledby="how-h">
        <div className={s.diagramIntro}>
          <h2 id="how-h">How the NCD chatbot picks its tables</h2>
          <p className="muted">
            Find the right tables first, then show the model only what exists. Choose a scenario, or let it play.
          </p>
        </div>
        <Flow scene={scenes.ncd} />
      </section>

      <section id="about" className="wrap section">
        <h2>How I work</h2>
        <div className={s.principles}>
          {principles.map((p) => (
            <div key={p.title}>
              <h3>{p.title}</h3>
              <p>{p.body}</p>
            </div>
          ))}
        </div>

        <h2 className={s.subhead}>Experience</h2>
        <p>
          <strong>{site.role}</strong>, {site.company}
        </p>
        <ol className={s.timeline}>
          {timeline.map((t) => (
            <li key={t.what}>
              <span className={s.when}>{t.when}</span>
              <span><strong>{t.what}</strong>: {t.note}</span>
            </li>
          ))}
        </ol>

        <h2 className={s.subhead}>Toolkit</h2>
        <dl className={s.toolkit}>
          {toolkit.map((t) => (
            <div key={t.area}>
              <dt>{t.area}</dt>
              <dd>{t.items}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="contact" className="wrap section">
        <h2>Contact</h2>
        <p className={s.contactLine}>
          Hiring for AI/ML or platform work? I&apos;m happy to walk you through any of these systems.
        </p>
        <ul className={s.links}>
          {site.email && <li><a href={`mailto:${site.email}`}>{site.email}</a></li>}
          {site.linkedin && <li><a href={site.linkedin}>LinkedIn</a></li>}
          {site.github && <li><a href={site.github}>GitHub</a></li>}
          {site.resume && <li><a href={site.resume}>Résumé (PDF)</a></li>}
        </ul>
      </section>
    </>
  );
}
