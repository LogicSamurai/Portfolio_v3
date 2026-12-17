import type { Metadata } from "next";
import Systems from "@/components/Systems";
import WorkCard from "@/components/WorkCard";
import { work } from "@/content/work";

export const metadata: Metadata = {
  title: "Work",
  description: "Grounded text-to-SQL, a tool-using agent, an honest AutoML pipeline and CI fleet research.",
};

export default function WorkIndex() {
  return (
    <>
      <header className="container page-head">
        <h1>Work</h1>
        <p className="lead">
          Four systems I designed and built in 2026: two in production or piloting with real users, one delivered, one
          research that decides how a rollout happens. Each has a full case study.
        </p>
      </header>

      <section className="container section" aria-label="Projects">
        <div className="card-grid">
          {work.map((w) => <WorkCard key={w.slug} w={w} detailed />)}
        </div>
      </section>

      <section className="container section" aria-labelledby="systems-h">
        <div className="section-head">
          <h2 id="systems-h">Inside the systems</h2>
          <p>Pick a system, then a scenario, and watch a request move through it.</p>
        </div>
        <Systems items={work.map(({ slug, name, diagram, color }) => ({ slug, name, diagram, color }))} />
      </section>
    </>
  );
}
