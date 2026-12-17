import type { Metadata } from "next";
import Link from "next/link";
import { ViewTransition } from "react";
import ProjectDemo from "@/components/ProjectDemo";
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

const toc = [
  ["problem", "The problem"],
  ["architecture", "Architecture"],
  ["built", "What I built"],
  ["results", "Results"],
  ["next", "What I'd do next"],
];

export default async function CaseStudy({ params }: { params: Promise<{ slug: string }> }) {
  const w = bySlug((await params).slug);
  if (!w) notFound();
  const i = work.indexOf(w);
  const next = work[(i + 1) % work.length];

  return (
    <article data-color={w.color}>
      <header className={`container ${s.head}`}>
        <Link href="/work" className={s.back} transitionTypes={["nav-back"]}>All work</Link>
        <div className={s.kicker}>
          <span className={s.project}>{w.name}</span>
          <span className="muted">{w.when}</span>
        </div>
        <div className={s.heroRow}>
          <div>
            <h1 className={s.title}>{w.title}</h1>
            <p className={s.summary}>{w.oneLine}</p>
          </div>
          <ViewTransition name={`demo-${w.slug}`} share="morph" default="none">
            <div className={s.demo}><ProjectDemo slug={w.slug} size="hero" /></div>
          </ViewTransition>
        </div>
        <dl className={s.facts}>
          <div><dt>My role</dt><dd>{w.role}</dd></div>
          <div><dt>Stack</dt><dd>{w.stack}</dd></div>
          <div><dt>Status</dt><dd>{w.status}</dd></div>
        </dl>
      </header>

      <div className={`container ${s.body}`}>
        <nav className={s.toc} aria-label="On this page">
          <p className={s.tocTitle}>On this page</p>
          <ol>
            {toc.map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}
          </ol>
        </nav>

        <div className={s.main}>
          <section id="problem" className={s.block}>
            <h2>The problem</h2>
            {w.problem.map((p) => <p key={p} className={s.lead}>{p}</p>)}
          </section>

          <section id="architecture" className={`${s.block} ${s.wide}`}>
            <div className={s.blockHead}>
              <h2>Architecture</h2>
              <p className="muted">Choose a scenario to watch it move through the system.</p>
            </div>
            <Flow scene={scenes[w.diagram]} color={w.color} />
          </section>

          <section id="built" className={s.block}>
            <h2>What I built</h2>
            <ul className={s.built}>
              {w.built.map((b) => <li key={b}><Rich text={b} /></li>)}
            </ul>
          </section>

          <section id="results" className={s.block}>
            <h2>Results</h2>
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

          <section id="next" className={s.block}>
            <h2>What I&apos;d do next</h2>
            <ul className={s.nextList}>
              {w.next.map((n) => <li key={n}>{n}</li>)}
            </ul>
          </section>
        </div>
      </div>

      <nav className={`container ${s.nextCase}`} aria-label="Next case study" data-color={next.color}>
        <Link href={`/work/${next.slug}`}>
          <span className="muted">Next case study</span>
          <span className={s.nextName}>{next.name}</span>
          <span className={s.nextTitle}>{next.title}</span>
        </Link>
      </nav>
    </article>
  );
}
