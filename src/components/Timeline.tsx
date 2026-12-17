import Link from "next/link";
import type { Milestone } from "@/content/about";
import s from "./Timeline.module.css";

const KIND = { work: "Work", education: "Education", hackathon: "Hackathon" };

export default function Timeline({ items, detailed = false }: { items: Milestone[]; detailed?: boolean }) {
  return (
    <ol className={s.timeline}>
      {items.map((m) => (
        <li key={m.title} className={s.entry} data-kind={m.kind}>
          <div className={s.when}>{m.when}</div>
          <div className={s.rail} aria-hidden="true"><span className={`${s.dot} snowcap`} /></div>
          <div className={s.card}>
            <p className={s.kind}>{KIND[m.kind]}</p>
            <h3 className={s.title}>{m.title}</h3>
            <p className={s.org}>{m.org}</p>
            {detailed && m.points ? (
              <ul className={s.points}>
                {m.points.map((p) => <li key={p}>{p}</li>)}
              </ul>
            ) : (
              <p className={s.summary}>{m.summary}</p>
            )}
            {m.projects && (
              <ul className={s.projects} aria-label="Projects">
                {m.projects.map((p) => (
                  <li key={p.slug} data-color={p.color}>
                    <Link href={`/work/${p.slug}`}>
                      <span className={s.pName}>{p.name}</span>
                      <span className={s.pWhen}>{p.when}</span>
                      {detailed && <span className={s.pNote}>{p.note}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
