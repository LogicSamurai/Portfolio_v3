import type { Metadata } from "next";
import Link from "next/link";
import { Figtree, Newsreader } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import Socials from "@/components/Socials";
import ThemeToggle, { themeBoot } from "@/components/ThemeToggle";
import { site } from "@/content/site";
import "./globals.css";
import s from "./layout.module.css";

// askDB's fonts (DESIGN.md §3)
const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });
const newsreader = Newsreader({ variable: "--font-newsreader", subsets: ["latin"], style: ["normal", "italic"] });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}: ${site.role}`, template: `%s · ${site.name}` },
  description:
    "I build LLM systems that answer from your data: grounded text-to-SQL, tool-using agents, honest AutoML, and the CI infrastructure around them.",
  openGraph: { images: ["/guru.png"] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${figtree.variable} ${newsreader.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBoot }} />
      </head>
      <body>
        <a href="#main" className={s.skip}>Skip to content</a>
        <header className={s.top} style={{ viewTransitionName: "site-header" }}>
          <div className={`container ${s.topInner}`}>
            <Link href="/" className={s.home}>
              <span className={s.mark} aria-hidden="true" />
              {site.name}
            </Link>
            <nav aria-label="Main" className={s.nav}>
              <Link href="/work">Work</Link>
              <Link href="/about">About</Link>
              <Link href="/contact">Contact</Link>
              <ThemeToggle className={s.toggle} />
            </nav>
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className={s.foot}>
          <div className={`container ${s.footInner}`}>
            <div className={s.footId}>
              <p>{site.name} · {site.role}</p>
              <Socials />
            </div>
            <p className="muted">Colours sampled from a painting of a snowy alley in early spring. Built with Next.js.</p>
          </div>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
