"use client";
import { useState } from "react";
import Link from "next/link";
import { track } from "@vercel/analytics";
import Flow from "@/components/Flow";
import { scenes } from "@/content/diagrams";
import type { Work } from "@/content/work";
import s from "./Systems.module.css";

type Item = Pick<Work, "slug" | "name" | "diagram" | "color">;

export default function Systems({ items }: { items: Item[] }) {
  const [i, setI] = useState(0);
  const [touched, setTouched] = useState(false);
  const cur = items[i];

  const pick = (k: number) => {
    setI(k);
    setTouched(true);
    track("systems_tab", { project: items[k].name });
  };

  return (
    <div>
      <div className={s.tabs} role="tablist" aria-label="Choose a system">
        {items.map((it, k) => (
          <button
            key={it.slug}
            role="tab"
            id={`tab-${it.slug}`}
            aria-selected={k === i}
            aria-controls="systems-panel"
            data-color={it.color}
            className={k === i ? s.on : ""}
            onClick={() => pick(k)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") pick((i + 1) % items.length);
              if (e.key === "ArrowLeft") pick((i - 1 + items.length) % items.length);
            }}
          >
            <i aria-hidden="true" />
            {it.name}
          </button>
        ))}
      </div>
      <div id="systems-panel" role="tabpanel" aria-labelledby={`tab-${cur.slug}`}>
        {/* remount per system so each starts at its first scenario */}
        <Flow key={cur.slug} scene={scenes[cur.diagram]} color={cur.color} autoplay={!touched} />
        <p className={s.more}>
          <Link href={`/work/${cur.slug}`}>Read the full {cur.name} case study</Link>
        </p>
      </div>
    </div>
  );
}
