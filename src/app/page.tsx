import Link from "next/link";
import HeroArt from "@/components/HeroArt";
import Socials from "@/components/Socials";
import Systems from "@/components/Systems";
import Timeline from "@/components/Timeline";
import WorkCard from "@/components/WorkCard";
import { timeline } from "@/content/about";
import { site } from "@/content/site";
import { work } from "@/content/work";
import s from "./page.module.css";

export default function Home() {
  return (
    <>
      <section className={`container ${s.hero}`}>
        <div className={s.petals} aria-hidden="true">
          {Array.from({ length: 10 }, (_, i) => <span key={i} />)}
        </div>
        <div className={s.heroText}>
          <p className={s.meta}>{site.role} at {site.company}</p>
          <h1>{site.name}</h1>
          <p className={s.lede}>I build LLM systems that answer from your data, not from memory.</p>
          <p className={s.intro}>
            Grounded text-to-SQL on a national government portal, a tool-using agent for an enterprise analytics product,
            an AutoML pipeline that refuses to ship a model it can&apos;t trust, and the CI fleet research behind our
            security gate.
          </p>
          <div className={s.actions}>
            <Link href="/work" className={s.primary}>See my work</Link>
            <Link href="/about" className={s.secondary}>About me</Link>
          </div>
          <div className={s.socialRow}><Socials email={false} /></div>
        </div>
        <HeroArt />
      </section>

      <section id="work" className="container section">
        <div className="section-head">
          <h2>Selected work</h2>
          <p>Four systems from 2026. Each card opens a case study with its architecture, results and what I&apos;d do next.</p>
        </div>
        <div className="card-grid">
          {work.map((w) => <WorkCard key={w.slug} w={w} />)}
        </div>
      </section>

      <section id="systems" className="container section">
        <div className="section-head">
          <h2>Inside the systems</h2>
          <p>Animated architecture for each project. Pick a system, then a scenario. Every diagram also shows what happens when something goes wrong.</p>
        </div>
        <Systems items={work.map(({ slug, name, diagram, color }) => ({ slug, name, diagram, color }))} />
      </section>

      <section id="experience" className="container section">
        <div className="section-head">
          <h2>Experience</h2>
          <p>Where I&apos;ve worked and studied, newest first.</p>
        </div>
        <Timeline items={timeline} />
        <p className="more-link"><Link href="/about">More about me</Link></p>
      </section>

      <section className="container section">
        <div className="evening snowcap">
          <div className="glow" aria-hidden="true" />
          <h2>Let&apos;s talk about your data problem.</h2>
          <p>Hiring for AI/ML or platform work? I&apos;m happy to walk you through any of these systems, including the parts that didn&apos;t work the first time.</p>
          <ul className="evening-links">
            <li><Link href="/contact" className="solid">Get in touch</Link></li>
            {site.email && <li><a href={`mailto:${site.email}`}>{site.email}</a></li>}
          </ul>
          <div style={{ marginTop: 20, position: "relative" }}><Socials email={false} /></div>
        </div>
      </section>
    </>
  );
}
