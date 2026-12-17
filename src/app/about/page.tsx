import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Socials from "@/components/Socials";
import Timeline from "@/components/Timeline";
import { beyond, earlierProjects, principles, skills, timeline } from "@/content/about";
import { site } from "@/content/site";
import s from "./about.module.css";

export const metadata: Metadata = {
  title: "About",
  description: "AI/ML engineer in Gujarat, India: experience, education, skills and how I work.",
};

export default function About() {
  return (
    <>
      <header className={`container page-head ${s.head}`}>
        <div>
          <h1>About</h1>
          <p className="lead">
            I&apos;m an {site.role} at {site.company} in {site.location}. I started out building web backends with
            Node.js and MySQL. Now I build the systems that let people ask questions of their data in plain language:
            retrieval, agents, evaluation, and the infrastructure that keeps them running.
          </p>
          <p className={s.sub}>
            I care most about the unglamorous parts: knowing when a model is wrong, making a system fail safely, and
            writing down why a decision was made.
          </p>
          <Socials />
        </div>
        <div className={`${s.portrait} snowcap`}>
          <Image src="/guru.png" alt="Illustrated portrait of Guru Patel" fill sizes="200px" />
        </div>
      </header>

      <section className="container section" aria-labelledby="exp-h">
        <div className="section-head">
          <h2 id="exp-h">Experience and education</h2>
          <p>Newest first. Project names open their case studies.</p>
        </div>
        <Timeline items={timeline} detailed />
      </section>

      <section className="container section" aria-labelledby="how-h">
        <div className="section-head">
          <h2 id="how-h">How I work</h2>
          <p>Three habits that show up in every project.</p>
        </div>
        <div className="principles">
          {principles.map((p) => (
            <div key={p.title} className="principle" data-color={p.color}>
              <span className="tile" aria-hidden="true" />
              <h3>{p.title}</h3>
              <p>{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container section" aria-labelledby="skills-h">
        <div className="section-head">
          <h2 id="skills-h">Skills</h2>
          <p>What I use day to day, grouped by where it sits in a system. Plus the soft skills that matter: communication, time management, problem-solving, adaptability.</p>
        </div>
        <div className="skill-groups">
          {skills.map((g) => (
            <div key={g.area} className="skill-group" data-color={g.color}>
              <h3>{g.area}</h3>
              <ul>{g.items.map((i) => <li key={i}>{i}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>

      <section className="container section" aria-labelledby="earlier-h">
        <div className={s.two}>
          <div>
            <h2 id="earlier-h" className={s.h2}>Earlier projects</h2>
            <ul className={s.list}>
              {earlierProjects.map((p) => (
                <li key={p.name}>
                  <h3>{p.name}</h3>
                  <p className={s.stack}>{p.stack}</p>
                  <p>{p.body}</p>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className={s.h2}>Beyond work</h2>
            <ul className={s.list}>
              {beyond.map((b) => (
                <li key={b.title}>
                  <h3>{b.title}</h3>
                  <p>{b.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="more-link"><Link href="/contact">Get in touch</Link></p>
      </section>
    </>
  );
}
