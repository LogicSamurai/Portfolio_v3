import type { Metadata } from "next";
import Link from "next/link";
import { Figtree, Newsreader } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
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
    <html lang="en" className={`${figtree.variable} ${newsreader.variable}`}>
      <body>
        <a href="#main" className={s.skip}>Skip to content</a>
        <header className={s.top}>
          <div className={`wrap-wide ${s.topInner}`}>
            <Link href="/" className={s.home}>{site.name}</Link>
            <nav aria-label="Main">
              <Link href="/#work">Work</Link>
              <Link href="/#about">About</Link>
              <Link href="/#contact">Contact</Link>
            </nav>
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className={s.foot}>
          <div className="wrap">
            <p className="muted">
              {site.name} · Built with Next.js. Colours borrowed from a snowy alley in early spring.
            </p>
          </div>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
