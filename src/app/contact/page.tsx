import type { Metadata } from "next";
import Socials from "@/components/Socials";
import { site } from "@/content/site";
import s from "./contact.module.css";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Guru Patel about AI/ML engineering and platform roles.",
};

export default function Contact() {
  const rows = [
    site.email && { label: "Email", value: site.email, href: `mailto:${site.email}` },
    site.phone && { label: "Phone", value: site.phone, href: `tel:${site.phone.replace(/\s/g, "")}` },
    site.linkedin && { label: "LinkedIn", value: site.linkedin.replace(/^https?:\/\/(www\.)?/, ""), href: site.linkedin },
    site.github && { label: "GitHub", value: site.github.replace(/^https?:\/\/(www\.)?/, ""), href: site.github },
    { label: "Location", value: site.location },
  ].filter(Boolean) as { label: string; value: string; href?: string }[];

  return (
    <>
      <header className="container page-head">
        <h1>Contact</h1>
        <p className="lead">
          I&apos;m looking for AI/ML engineering and platform roles: LLM systems, retrieval, agents, evaluation, and the
          infrastructure around them. Email is the fastest way to reach me.
        </p>
      </header>

      <section className={`container section ${s.grid}`}>
        <div className="evening snowcap">
          <div className="glow" aria-hidden="true" />
          <h2>Say hello.</h2>
          <p>Tell me what you&apos;re building and where it hurts.</p>
          <ul className="evening-links">
            {site.email && <li><a href={`mailto:${site.email}`} className="solid">Email me</a></li>}
            {site.resume && <li><a href={site.resume}>Download résumé</a></li>}
          </ul>
          <div style={{ marginTop: 20, position: "relative" }}><Socials email={false} /></div>
        </div>

        <dl className={s.details}>
          {rows.map((r) => (
            <div key={r.label}>
              <dt>{r.label}</dt>
              <dd>{r.href ? <a href={r.href}>{r.value}</a> : r.value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
