"use client";
// Animated architecture diagram. A React port of the widget engine in Guru's
// runner-fleet handbook (argus-docs/runner-fleet/iso3d.py): scenario buttons,
// step controls, packets travelling along connectors, and an always-visible
// outcome list so the static frame (no JS, print, reduced motion) is complete.
import { useCallback, useEffect, useRef, useState } from "react";
import { track } from "@vercel/analytics";
import type { Link, Scene, Step, Verdict } from "@/content/diagrams";
import s from "./Flow.module.css";

const W = 1040;
const H = 480;
const NODE_W = 176;
const NODE_H = 64;
const VERDICT: Record<Verdict, string> = { ok: "var(--moss)", bad: "var(--brick)", warn: "var(--amber)", info: "var(--slate)" };
const VLABEL: Record<Verdict, string> = { ok: "works", bad: "fails, then recovers", warn: "caught and handled", info: "how it works" };

const pathD = (l: Link) => "M" + l.pts.map((p) => p.join(" ")).join(" L");

// Label on the longest segment: above horizontals, beside verticals (6–8px gap).
function labelBox(l: Link) {
  if (!l.t) return null;
  let best = -1, bi = 0;
  for (let i = 0; i < l.pts.length - 1; i++) {
    const len = Math.hypot(l.pts[i + 1][0] - l.pts[i][0], l.pts[i + 1][1] - l.pts[i][1]);
    if (len > best) { best = len; bi = i; }
  }
  const [ax, ay] = l.pts[bi], [bx, by] = l.pts[bi + 1];
  const mx = (ax + bx) / 2, my = (ay + by) / 2;
  const w = l.t.length * 6.4 + 12;
  const vertical = ax === bx;
  const x = vertical ? (l.side === "left" ? mx - 8 - w : mx + 8) : mx - w / 2;
  const y = vertical ? my - 8 : my - 22;
  return { x, y, w, h: 16, text: l.t };
}

type Pk = { g: SVGGElement; trail: SVGPathElement; path: SVGPathElement; len: number; rev: boolean; dur: number; t0: number; hold?: number };

export default function Flow({ scene, color = "slate", autoplay = true }: { scene: Scene; color?: string; autoplay?: boolean }) {
  const [flow, setFlow] = useState(0);
  const [step, setStep] = useState(-1); // -1 = overview (static frame)
  const [playing, setPlaying] = useState(false);
  const root = useRef<HTMLElement>(null);
  const pkLayer = useRef<SVGGElement>(null);
  const paths = useRef<Record<string, SVGPathElement | null>>({});
  const packets = useRef<Pk[]>([]);
  const raf = useRef(0);
  const timers = useRef<number[]>([]);
  const auto = useRef(0);
  const reduced = useRef(false);

  const F = scene.flows[flow];
  const cur: Step | null = step >= 0 ? F.steps[step] : null;

  const clearPackets = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    packets.current.forEach((p) => { p.g.remove(); p.trail.remove(); });
    packets.current = [];
    cancelAnimationFrame(raf.current);
    raf.current = 0;
  };

  const tick = useCallback((now: number) => {
    packets.current = packets.current.filter((k) => {
      const f = Math.min(1, (now - k.t0) / k.dur);
      const e = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
      const pos = k.rev ? (1 - e) * k.len : e * k.len;
      const pt = k.path.getPointAtLength(pos);
      k.g.setAttribute("transform", `translate(${pt.x.toFixed(1)},${pt.y.toFixed(1)})`);
      const back = k.path.getPointAtLength(k.rev ? Math.min(k.len, pos + 44) : Math.max(0, pos - 44));
      k.trail.setAttribute("d", `M${back.x} ${back.y} L${pt.x} ${pt.y}`);
      if (f >= 1) {
        k.hold = k.hold ?? now;
        const fade = (now - k.hold) / 1200;
        if (fade >= 1) { k.g.remove(); k.trail.remove(); return false; }
        k.g.style.opacity = String(1 - fade);
        k.trail.style.opacity = String(0.45 * (1 - fade));
      }
      return true;
    });
    raf.current = packets.current.length ? requestAnimationFrame(tick) : 0;
  }, []);

  const launch = useCallback((l: string, text: string, kind?: string, rev = false) => {
    const path = paths.current[l];
    const layer = pkLayer.current;
    if (!path || !layer) return;
    const NS = "http://www.w3.org/2000/svg";
    const col = kind === "bad" ? "var(--brick)" : kind === "slate" ? "var(--slate)" : "var(--c)";
    const trail = document.createElementNS(NS, "path");
    trail.setAttribute("class", s.trail);
    trail.style.stroke = col;
    const g = document.createElementNS(NS, "g");
    const dot = document.createElementNS(NS, "circle");
    dot.setAttribute("r", "5");
    dot.style.fill = col;
    const w = text.length * 6.6 + 14;
    const rect = document.createElementNS(NS, "rect");
    Object.entries({ x: "9", y: "-24", width: String(w), height: "18", rx: "3" }).forEach(([a, v]) => rect.setAttribute(a, v));
    rect.style.fill = col;
    const t = document.createElementNS(NS, "text");
    t.setAttribute("x", "16");
    t.setAttribute("y", "-11");
    t.setAttribute("class", s.pkText);
    t.textContent = text;
    g.append(dot, rect, t);
    layer.append(trail, g);
    packets.current.push({ g, trail, path, len: path.getTotalLength(), rev, dur: 1700, t0: performance.now() });
    if (!raf.current) raf.current = requestAnimationFrame(tick);
  }, [tick]);

  // Fire packets whenever the visible step changes (not on the static frame).
  useEffect(() => {
    clearPackets();
    if (!cur || reduced.current) return;
    (cur.pk ?? []).forEach((p) => {
      timers.current.push(window.setTimeout(() => launch(p.l, p.t, p.k, !!p.r), p.d ?? 0));
    });
    return clearPackets;
  }, [cur, launch]);

  const stop = useCallback(() => {
    clearTimeout(auto.current);
    auto.current = 0;
    setPlaying(false);
  }, []);

  const play = useCallback((f: number) => {
    clearTimeout(auto.current);
    setFlow(f);
    setStep(0);
    setPlaying(true);
    let k = 0;
    const n = scene.flows[f].steps.length;
    const go = () => {
      auto.current = window.setTimeout(() => {
        k++;
        if (k < n) { setStep(k); go(); } else setPlaying(false);
      }, 4400);
    };
    go();
  }, [scene]);

  // Start once, when scrolled into view. Reduced motion: final static frame.
  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced.current) { setStep(scene.flows[0].steps.length - 1); return; }
    if (!autoplay) { play(0); return; }
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { play(0); io.disconnect(); }
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); clearTimeout(auto.current); };
  }, [play, scene, autoplay]);

  const choose = (i: number) => {
    track("diagram_scenario", { diagram: scene.id, scenario: scene.flows[i].label });
    if (reduced.current) { stop(); setFlow(i); setStep(scene.flows[i].steps.length - 1); return; }
    play(i);
  };

  const hi = new Set(cur?.hi ?? []);
  const dead = new Set(cur?.dead ?? []);
  const activeLinks = new Set((cur?.pk ?? []).map((p) => p.l));
  const dim = hi.size > 0;
  const end = cur?.end;
  const endNode = end && scene.nodes.find((n) => n.id === end.id);
  const slug = `flow-${scene.id}`;

  return (
    <figure className={`${s.fig} snowcap`} ref={root} aria-labelledby={`${slug}-cap`} data-color={color}>
      <div className={s.bar}>
        <p className={s.title} id={`${slug}-cap`}>{scene.title}</p>
        <div className={s.controls}>
          <button type="button" onClick={() => { stop(); setStep((v) => Math.max(0, v - 1)); }} aria-label="Previous step">‹</button>
          <button type="button" className={playing ? s.on : ""} onClick={() => (playing ? stop() : play(flow))}>
            {playing ? "Pause" : "Play"}
          </button>
          <button type="button" onClick={() => { stop(); setStep((v) => Math.min(F.steps.length - 1, v + 1)); }} aria-label="Next step">›</button>
        </div>
      </div>

      <div className={s.chips} role="group" aria-label="Choose a scenario">
        {scene.flows.map((f, i) => (
          <button key={f.label} type="button" aria-pressed={i === flow} className={i === flow ? s.on : ""} onClick={() => choose(i)}>
            <i style={{ background: VERDICT[f.verdict] }} aria-hidden="true" />
            {f.label}
          </button>
        ))}
      </div>

      <div className={s.scroll}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ minWidth: 820 }} role="img" aria-labelledby={`${slug}-title ${slug}-desc`} className={dim ? s.dim : ""}>
          <title id={`${slug}-title`}>{scene.title}</title>
          <desc id={`${slug}-desc`}>{scene.desc}</desc>
          <defs>
            <marker id={`${slug}-arrow`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0L10 5L0 10z" fill="var(--muted)" />
            </marker>
          </defs>

          {/* arrows before boxes */}
          {scene.links.map((l) => (
            <path
              key={l.id}
              ref={(el) => { paths.current[l.id] = el; }}
              d={pathD(l)}
              className={`${s.link} ${l.dash ? s.dash : ""} ${activeLinks.has(l.id) ? s.active : ""}`}
              markerEnd={`url(#${slug}-arrow)`}
            />
          ))}

          {scene.nodes.map((n) => (
            <g key={n.id} className={`${s.node} ${s["k_" + (n.kind ?? "n")]} ${hi.has(n.id) ? s.hi : ""} ${dead.has(n.id) ? s.dead : ""}`}>
              <rect x={n.x} y={n.y} width={NODE_W} height={NODE_H} rx="6" className={s.box} />
              {n.kind === "store" && <path d={`M${n.x + 12} ${n.y + 10} h${NODE_W - 24}`} className={s.storeLine} />}
              <text x={n.x + NODE_W / 2} y={n.y + (n.sub ? 29 : 37)} textAnchor="middle" className={s.name}>{n.name}</text>
              {n.sub && <text x={n.x + NODE_W / 2} y={n.y + 47} textAnchor="middle" className={s.sub}>{n.sub}</text>}
            </g>
          ))}

          {/* labels last, on opaque masks */}
          {scene.links.map((l) => {
            const b = labelBox(l);
            if (!b) return null;
            return (
              <g key={l.id + "t"} className={`${s.label} ${activeLinks.has(l.id) ? s.active : ""}`}>
                <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="2" />
                <text x={b.x + b.w / 2} y={b.y + 11.5} textAnchor="middle">{b.text}</text>
              </g>
            );
          })}

          <g ref={pkLayer} aria-hidden="true" />

          {end && endNode && (
            <g key={`${flow}-${step}`} className={s.badge} aria-hidden="true">
              {(() => {
                const w = end.t.length * 7.2 + 20;
                const x = endNode.x + NODE_W / 2;
                const y = endNode.y - 8;
                return (
                  <>
                    <rect x={x - w / 2} y={y - 24} width={w} height={22} rx="4" fill={VERDICT[end.k]} />
                    <path d={`M${x - 5} ${y - 2} L${x} ${y + 4} L${x + 5} ${y - 2}Z`} fill={VERDICT[end.k]} />
                    <text x={x} y={y - 9} textAnchor="middle">{end.t}</text>
                  </>
                );
              })()}
            </g>
          )}
        </svg>
      </div>

      <p className={s.caption} aria-live="polite">
        {cur ? (
          <>
            <span className={s.stepNo}>{F.label}, step {step + 1} of {F.steps.length}</span>
            <span dangerouslySetInnerHTML={{ __html: cur.cap }} />
          </>
        ) : (
          <span>{scene.desc}</span>
        )}
      </p>

      <ul className={s.out}>
        {scene.flows.map((f) => (
          <li key={f.label}>
            <i style={{ background: VERDICT[f.verdict] }} aria-hidden="true" />
            <span><b>{f.label}</b> ({VLABEL[f.verdict]}): {f.summary.replace(/`/g, "")}</span>
          </li>
        ))}
      </ul>

      <div className={s.legend} aria-hidden="true">
        <span><i className={s.lgFocal} />focus of the design</span>
        <span><i className={s.lgStore} />data store</span>
        <span><i className={s.lgDash} />optional / designed, not built</span>
      </div>
    </figure>
  );
}
