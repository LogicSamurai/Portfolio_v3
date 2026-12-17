import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Flow from "@/components/Flow";
import Rich from "@/components/Rich";
import { scenes } from "@/content/diagrams";
import { bySlug, work } from "@/content/work";
import s from "./case.module.css";

export function generateStaticParams() {
  return work.map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const w = bySlug((await params).slug);
  return w ? { title: w.name, description: w.oneLine } : {};
}

export default async function CaseStudy({ params }: { params: Promise<{ slug: string }> }) {
  const w = bySlug((await params).slug);
  if (!w) notFound();
  const i = work.indexOf(w);
  const next = work[(i + 1) % work.length];

  return (
    <article>
      <header className={`wrap ${s.head}`}>
        <Link href="/#work" className={s.back}>All work</Link>
        <p className={s.project}>{w.name}</p>
        <h1>{w.title}</h1>
        <p className={s.summary}>{w.oneLine}</p>
        <dl className={s.facts}>
          <div><dt>My role</dt><dd>{w.role}</dd></div>
          <div><dt>Stack</dt><dd>{w.stack}</dd></div>
          <div><dt>Status</dt><dd>{w.status}</dd></div>
        </dl>
      </header>

      <section className="wrap section" aria-labelledby="problem">
        <h2 id="problem">The problem</h2>
        {w.problem.map((p) => <p key={p}>{p}</p>)}
      </section>

      <section className="wrap-wide section" aria-labelledby="arch">
        <div className={s.narrow}>
          <h2 id="arch">Architecture</h2>
          <p className="muted">Choose a scenario to see it move through the system.</p>
        </div>
        <Flow scene={scenes[w.diagram]} />
      </section>

      <section className="wrap section" aria-labelledby="built">
        <h2 id="built">What I built</h2>
        <ul className={s.built}>
          {w.built.map((b) => <li key={b}><Rich text={b} /></li>)}
        </ul>
      </section>

      <section className="wrap section" aria-labelledby="results">
        <h2 id="results">Results</h2>
        <ul className={s.results}>
          {w.results.map((r) => (
            <li key={r.label}>
              <span className={s.value}>{r.value}</span>
              <span className={s.rlabel}>{r.label}</span>
              <span className={s.how}>{r.how}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap section" aria-labelledby="next">
        <h2 id="next">What I&apos;d do next</h2>
        <ul className={s.built}>
          {w.next.map((n) => <li key={n}>{n}</li>)}
        </ul>
      </section>

      <nav className={`wrap section ${s.nextCase}`} aria-label="Next case study">
        <Link href={`/work/${next.slug}`}>
          <span className="muted">Next</span>
          <span className={s.nextName}>{next.name}</span>
        </Link>
      </nav>
    </article>
  );
}
