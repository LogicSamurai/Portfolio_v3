# DESIGN.md: Guru Patel portfolio

The design system and layout plan. Content facts come from `PROFILE_DOSSIER.md`.

## 1. Brief, in one line
A **simple, quiet, easy-to-read** portfolio for an AI/ML + DevOps engineer. A recruiter should understand who Guru is and what he built **in under 60 seconds**. Then the architecture diagrams show *how* he built it.

The mood comes from the reference painting: a snowy cobblestone alley in early spring, with warm brick, cool slate roofs, snow resting on ledges, pink blossom, and one warm lamp.
- We borrow its **palette and its one memorable detail** (snow resting on edges).
- We do **not** borrow its density. The painting is busy; the page is not.

**Explicit non-goals** (from feedback on jaiminpatel.dev being too cluttered):
- no layer matrix
- no experiment grids
- no writing feed
- no evidence badges on every line
- no Ctrl-K search

## 2. Color: "the alley"
| Token | Hex | From the painting | Use |
|---|---|---|---|
| `--snow` | `#F4F5F2` | snow in shade (cool, not cream) | page background |
| `--stone` | `#E4E1DB` | sunlit paving | cards, diagram canvas, hairlines at 60% |
| `--iron` | `#2C2A2B` | metal bin, drainpipe | body text, strokes |
| `--cobble` | `#6A6763` | cobblestone shadow | secondary text, default arrows |
| `--brick` | `#9C4632` | brick walls | **the one accent**: links, focal nodes, active state |
| `--slate` | `#4F6F80` | snowy roof tiles | technical / "API call" connectors, code |
| `--blossom` | `#E7A3B5` | cherry blossom | decoration only: petals, selection highlight. **Never text.** |
| `--lamp` | `#E3A845` | wall lamp, the cat | "result" badges in diagrams only |

Rules:
- **Brick is used sparingly**: links, one focal node per diagram, and the active button.
- Blossom and lamp are seasoning; if you can see them everywhere, there is too much.
- Contrast: iron on snow ≈ 13:1; cobble on snow ≈ 5.3:1; brick on snow ≈ 6.4:1. All pass AA.

## 3. Type: askDB's families
askDB declares `Matter` / `Season Mix` but never loads them. What actually renders is **Figtree** (sans) and **Newsreader** (serif), both loaded via `next/font/google`. We use exactly those.

| Role | Face | Size / line-height |
|---|---|---|
| Display (name, case-study titles) | Newsreader 500, optical size on | 56 / 1.05 (mobile 40) |
| Section headings | Newsreader 500 | 32 / 1.15 |
| Card titles | Newsreader 500 | 24 / 1.2 |
| Body | Figtree 400 | 17 / 1.6, measure ≤ 68ch |
| Small / meta | Figtree 500 | 14 / 1.45 |
| Code, ports, model names in diagrams | `ui-monospace` (askDB's mono stack) | 12–13 |

Scale ratio is about 1.333 (perfect fourth). Sentence case everywhere.
- No all-caps labels.
- No eyebrows above headings.
- No accented single word in headlines.

## 4. Layout
One centered column, **max 720px** for reading, widening to 1040px only for diagrams. Everything is left-aligned. Generous vertical rhythm (section gap 128px desktop / 88px mobile). There is no sidebar.

```
┌──────────────────────────────────────────────┐
│ Guru Patel                Work  About  Contact│  ← thin top bar, sticky, no logo art
├──────────────────────────────────────────────┤
│ ┌────┐                                        │
│ │ win│  Guru Patel                            │  HERO
│ │dow │  I build LLM systems that answer       │  avatar inside an arched window
│ └────┘  from your data, not from memory.      │  (the blue sky reads as "outside"),
│         2-line intro · [See my work] [Email]  │  snow resting on the sill
├──────────────────────────────────────────────┤
│ Selected work                                 │  4 rows, NOT a card grid:
│ ─ NCD Grounded RAG ......... live, gov portal │  title, one-sentence problem,
│ ─ askDB agent ............. 8 tools, RCA      │  one key result, → case page
│ ─ SilverML AutoML ......... honest holdout    │
│ ─ Argus runner fleet ...... 19 failure tests  │
├──────────────────────────────────────────────┤
│ [ animated diagram: grounded retrieval ]      │  one live diagram on the home page
├──────────────────────────────────────────────┤
│ How I work: 3 short principles                │
│ Experience: 1 role, simple list               │
│ Toolkit: 4 plain lines, no logos              │
│ Contact: email + links                        │
└──────────────────────────────────────────────┘
```

**Case-study page** (`/work/[slug]`), the same shape for all four:
1. Title + one-line summary + 3 facts (role, stack, status)
2. Problem: a short paragraph
3. **Architecture**: animated diagram with scenario buttons
4. What I built: 4–6 bullets
5. Results: 2–4 numbers, each with *how it was measured*
6. What I'd do next: honest gaps (shows senior thinking)
7. Next case → link

## 5. The signature: snow on ledges
The page's one memorable detail is **snow resting on top edges**: an irregular, soft white cap on
- the avatar window sill
- each work row's top divider, on hover or focus only
- the diagram frame

It's an SVG mask in the shape of a drift, applied with CSS. Everything else stays flat and quiet. Hairlines are used instead of shadows, and corner radius is 6px (8px on the window arch).

Motion (one orchestrated moment plus responsive motion):
- **On load:** a handful of blossom petals drift once across the hero, then stop.
- **Diagrams:** packets travel along connectors and steps advance. This starts when the diagram scrolls into view, and can be paused, stepped, or switched by scenario.
- **Everything else:** only hover and focus feedback.
- `prefers-reduced-motion`: no petals, and diagrams show their final static frame.

## 6. Diagrams
The engine is ported from Guru's runner-fleet handbook (`argus-docs/runner-fleet/iso3d.py`), restyled with the tokens above, and follows the diagram-design rules:
- ≤ 9 nodes
- orthogonal connectors only
- labels on opaque masks
- one or two brick focal nodes
- legend strip below
- the full static frame visible without JS

| Diagram | Focal node | Scenarios |
|---|---|---|
| NCD grounded retrieval | table scoring | normal question · invented column → repair · same question twice |
| askDB agent | agent loop | simple question · "why did sales drop?" (RCA) · unclear → ask & resume |
| SilverML pipeline | holdout gate | model wins · overfit caught → ship baseline |
| Argus runner fleet | `integrate-argus.yml` | MR scanned · VM dies mid-job · release & rollback |

## 7. Copy voice
- Plain, first person, specific.
- Numbers always say how they were measured ("RAGAS, 75 questions").
- No "passionate", "cutting-edge", or "leveraging".
- Credit teammates where the dossier says so.

## 8. Plan review: what I changed from my first instinct
- **First instinct:** a card grid for projects. **Changed to** plain rows, because a grid reads as a template, and rows are faster to scan.
- **First instinct:** a cream background with a terracotta accent. That is the generic AI-portfolio look, and the brick could slide into it. **Changed to** a *cool* snow base (`#F4F5F2`) and a darker brick, so the page feels like winter light, not parchment.
- **First instinct:** the reference painting as a hero image. **Dropped:** it's someone else's artwork, and too busy. We take its palette and the snow detail only.
- **Dropped:** the evidence-badge system from the reference site. The measurement method goes into the result sentence instead, so it's still honest with less clutter.

## 9. Tech
- Next.js (App Router, TypeScript) and plain CSS modules. No Tailwind and no UI kit.
- `@vercel/analytics` in the root layout. Page views cover case-study opens, and a custom `diagram_scenario` event records which scenarios people click.
- Images go through `next/image`.
- Static pages for every case study.
- Quality floor: responsive to 360px, visible keyboard focus, reduced motion respected, semantic headings, alt text.
