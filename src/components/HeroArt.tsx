import Image from "next/image";
import s from "./HeroArt.module.css";

// Clothesline from the painting: cream, rose, and yellow-check laundry.
// Each piece names one area of work. Curve: M0 36 Q260 86 520 28.
const laundry = [
  { x: 36, top: 50, w: 110, h: 92, fill: "var(--cream)", label: "Retrieval", delay: "0s" },
  { x: 182, top: 59, w: 100, h: 110, fill: "var(--rose-cloth)", label: "Agents", delay: "0.25s" },
  { x: 318, top: 52, w: 104, h: 86, fill: "url(#gingham)", label: "MLOps", delay: "0.5s" },
];

const flowers: [number, number, number][] = [
  [492, 22, 1], [466, 52, 0.85], [506, 70, 0.9], [474, 98, 0.8], [500, 124, 1], [462, 146, 0.7],
];

function Flower({ x, y, k }: { x: number; y: number; k: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="0" cy="-6.5" rx="5" ry="6.5" transform={`rotate(${a})`} className={s.petal} />
      ))}
      <circle r="2.6" className={s.pistil} />
    </g>
  );
}

export default function HeroArt() {
  return (
    <div className={s.art}>
      <svg viewBox="0 0 520 470" className={s.svg} aria-hidden="true">
        <defs>
          <pattern id="gingham" width="12" height="12" patternUnits="userSpaceOnUse">
            <rect width="12" height="12" className={s.checkBase} />
            <rect width="6" height="12" className={s.checkBand} />
            <rect width="12" height="6" className={s.checkBand} />
          </pattern>
        </defs>

        {/* blossom branch reaching in from the top right */}
        <path d="M520 0 C500 30 488 60 482 92 S474 130 466 150" className={s.branch} />
        <path d="M488 60 C496 66 502 68 512 70" className={s.twig} />
        <path d="M482 104 C490 112 496 118 506 122" className={s.twig} />

        <path d="M0 36 Q260 86 520 28" className={s.line} />

        {laundry.map((l) => (
          <g key={l.label} className={s.cloth} style={{ animationDelay: l.delay, transformOrigin: `${l.x + l.w / 2}px ${l.top}px` }}>
            <path
              d={`M${l.x} ${l.top} h${l.w} v${l.h - 8} q-${l.w / 4} 10 -${l.w / 2} 0 t-${l.w / 2} 0 Z`}
              fill={l.fill}
              className={s.fabric}
            />
            <rect x={l.x + 14} y={l.top - 6} width="6" height="16" rx="1.5" className={s.pin} />
            <rect x={l.x + l.w - 20} y={l.top - 6} width="6" height="16" rx="1.5" className={s.pin} />
            <text x={l.x + l.w / 2} y={l.top + l.h / 2 + 4} textAnchor="middle" className={s.tag}>{l.label}</text>
          </g>
        ))}

        {flowers.map(([x, y, k], i) => <Flower key={i} x={x} y={y} k={k} />)}
      </svg>

      <div className={`${s.window} snowcap`}>
        <div className={s.pane}>
          <Image src="/guru.png" alt="Illustrated portrait of Guru Patel in orange sunglasses and headphones" fill sizes="220px" priority />
        </div>
      </div>
    </div>
  );
}
