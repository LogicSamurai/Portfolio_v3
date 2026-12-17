import Link from "next/link";
import { ViewTransition } from "react";
import ProjectDemo from "./ProjectDemo";
import type { Work } from "@/content/work";
import s from "./WorkCard.module.css";

export default function WorkCard({ w, detailed = false }: { w: Work; detailed?: boolean }) {
  return (
    <article className={s.card} data-color={w.color}>
      <div className={s.panel}>
        <div className={s.panelTop}>
          <span className={s.name}>{w.name}</span>
          <span className={s.when}>{w.when}</span>
        </div>
        <p className={s.key}>{w.keyResult}</p>
        <p className={s.status}>{w.status}</p>
        <ViewTransition name={`demo-${w.slug}`} share="morph" default="none">
          <div className={s.demo}><ProjectDemo slug={w.slug} /></div>
        </ViewTransition>
      </div>
      <div className={s.body}>
        <h3>
          <Link href={`/work/${w.slug}`} className={s.link} transitionTypes={["nav-forward"]}>{w.title}</Link>
        </h3>
        <p className={s.line}>{w.oneLine}</p>
        {detailed && (
          <dl className={s.meta}>
            <div><dt>Role</dt><dd>{w.role}</dd></div>
            <div><dt>Stack</dt><dd>{w.stack}</dd></div>
          </dl>
        )}
        <ul className={s.highlights}>
          {w.highlights.map((h) => <li key={h}>{h}</li>)}
        </ul>
        <div className={s.foot}>
          <ul className={s.tags} aria-label="Topics">
            {w.tags.map((t) => <li key={t}>{t}</li>)}
          </ul>
          <span className={s.read} aria-hidden="true">Read the case study ›</span>
        </div>
      </div>
    </article>
  );
}
