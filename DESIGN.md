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

## 2. Color: sampled from the painting (v2)
The colours were measured region by region: the most saturated, brightest and darkest pixels of each object in the painting. Painted strokes average out to grey, so I used those rather than averages.

| Object in the painting | Measured | Light theme token | Dark theme token | Role |
|---|---|---|---|---|
| Fresh snow / snow in shade | `#ECE6E6` / `#ADACB7` (lavender) | `--bg #FBFAF9`, `--shade #F1EEF2` | `--ink #ECE6E6`, `--muted #ADACB7` | page, panels / text |
| Snowy roof slate | `#5A6D77` | `--slate #4C6270` | `--bg #1B2125` (roofs at dusk), `--slate #9FB6C2` | askDB; data stores; links in diagrams |
| Sunlit brick | `#C86132`, deep `#8C4A2D` | `--brick #A8502A` | `--brick #E2855A` | primary accent, NCD |
| The ginger cat | `#D18646` | `--ginger #9C5A24` | `--ginger #E3A066` | SilverML |
| Potted plants | `#767629` | `--moss #5E5E22` | `--moss #B5B46A` | Argus, "designed" nodes |
| Pink laundry | `#BA7A78` | `--rose #9A5459` | `--rose #E2B4B4` | cloth in the hero |
| Cherry blossom | `#E2C8C6` → `#C09495` | `--blossom` | `--blossom` | petals, selection |
| Lamp / window glow | `#EBBE8E` | `--lamp` | `--lamp` | glow behind the avatar, contact card |
| Cream / yellow-check laundry | `#ECD7C7` / `#CC9457` | `--cream`, `--check` | dimmed | hero cloth |
| Iron bin, dark wood | `#342F2D` / `#835633` | `--ink #2E2826`, `--wood` | `--wood #A9774F` | text / window frame, branch |

**Light theme, "snow morning":** a snowy white page, with colour carried by the content: project colours, tinted panels, diagrams.
**Dark theme, "the alley at dusk":** a slate-roof night, with snow-white text and lamp-lit accents.

Every text colour passes WCAG AA on its background in both themes (checked).

**Each project owns one colour**, used everywhere it appears (timeline dot, card edge, highlights, diagram focal nodes and packets, case-page accents):
- NCD = brick
- askDB = slate
- SilverML = ginger
- Argus = moss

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

## 4. Layout (v2)
One **1120px container** for everything, so text and diagrams share the same edges. In v1 the diagram was wider than the text column, which looked odd.

Section headers put the title on the left and a one-line description on the right, on the same baseline.

Pages: `/` (overview), `/work`, `/work/[slug]`, `/about`, `/contact`. Content lives in `src/content/` (`work.ts`, `about.ts`, `site.ts`).

```
HOME      hero (clothesline + avatar) / Selected work: 2-col project cards / Inside the systems (tabs + diagram)
          / Experience: short timeline / evening card → /contact
WORK      page head / project cards with role + stack / systems gallery
ABOUT     intro + arched portrait / detailed experience timeline (bullets, linked project tiles)
          / How I work / Skills (5 colour groups) / Earlier projects + Beyond work
CONTACT   evening card (email, résumé) + details list (email, phone, LinkedIn, GitHub, location; empty = hidden)
```

**Project card:** square-ish (6px radius). The top panel is tinted in the project colour and carries the headline result; the body has the title, summary, highlights and tags. The whole card is the link.
**Experience timeline:** date | rail with a square snow-capped dot | squared card (4px radius, no coloured edge). The dot and date are coloured by kind: work = brick, education = slate, hackathon = ginger. On `/` each entry shows a one-line summary; on `/about` it shows the bullet points.

**Case page:**
- full-width header: project pill, title, summary, 3-column facts panel
- below it, a sticky "On this page" list on the left and the reading column on the right
- the **Architecture block breaks out to the full container width**, so it lines up with the header
- results as tinted tiles; next case study as a card

## 5. Signature details
- **Snow resting on edges:** window sill, timeline dots, diagram frames, contact card.
- **The clothesline** from the painting carries the three areas of work.
- **Motion:** petals drift once and the laundry sways twice, both on load. Diagrams animate when scrolled into view. Everything else moves only on hover or focus. `prefers-reduced-motion` turns all of it off.
- **Theme:** follows the system setting by default, with a toggle in the header. An inline script sets the theme before paint, so there's no flash.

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


## 10. Project demos and page transitions
- **`ProjectDemo`** replays each project as the product a user sees: questions, summaries, charts, tables and dashboards. It never shows internals such as table names, prompts, tool names or infrastructure; the architecture diagrams carry the "how". Data is mock unless the case study already publishes it.
  - NCD: a portal dashboard with the chat widget. A question becomes a summary, then a chart, then a table, then PDF/CSV export and follow-up suggestions.
  - askDB: a "why" question. The agent works through plain-language steps and asks one clarifying question. You get a summary, a trend chart and a table, then the result is pinned to a dashboard.
  - SilverML: upload a CSV and preview it. Training runs with a live log of attempts and backtracking. The results show a forecast chart, a leaderboard and the "use the baseline" recommendation.
  - Argus: the merge request's security gate runs three scans. A runner goes offline and its job moves to another runner. The findings table appears, then Merge is enabled.
- The same component appears in the project card and in the case-page hero. Sizes use `em`, so one design scales.
- It loops only while on screen. Under reduced motion it shows the final frame. Its progress is kept across navigation, so the case page continues the replay from the card.
- **Transitions** use React `<ViewTransition>` (Next 16, no config):
  - the card demo and the hero demo share `name="demo-<slug>"`, so the window morphs from the card into the hero
  - card links carry `nav-forward`; "All work" carries `nav-back`
  - the rest of the page fades and rises
  - the header is anchored (`site-header`)
  - reduced motion turns all of it off
