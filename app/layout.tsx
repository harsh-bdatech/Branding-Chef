import type { Metadata, Viewport } from "next";
import { Funnel_Display, Figtree, Bricolage_Grotesque, Instrument_Serif } from "next/font/google";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { Header } from "@/components/nav/Header";
import { Footer } from "@/components/sections/Footer";
import { IntroLoader } from "@/components/loader/IntroLoader";
import "./globals.css";

const funnel = Funnel_Display({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-funnel", display: "swap" });
/** The pinned statement only: heavy and slightly condensed (stand-in for two26's licensed MD Nichrome Dark). */
const statement = Bricolage_Grotesque({ subsets: ["latin"], axes: ["wdth"], variable: "--font-bricolage", display: "swap" });
/** The hero sentence (Harsh, 2026-12-08: "choose the most premium font available"): an editorial serif,
 *  roman for the words and italic for the tasks. The free cousin of PP Editorial New / PP Migra,
 *  the serifs on Awwwards-winning agency sites. */
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-instrument", display: "swap" });
const figtree = Figtree({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-figtree", display: "swap" });

export const metadata: Metadata = {
  title: "BrandingChef – Crafting your legacy",
  description:
    "Your done-for-you brand and content team. BrandingChef plans your brand, scripts your ideas, films your story (or uses your AI clone), edits your content and posts it everywhere. You just approve.",
  icons: { icon: "/brand/favicon.png" },
};

export const viewport: Viewport = { themeColor: "#f4f5f3" };

/**
 * Before paint: mark JS as running, start at the top on a fresh load, and (unless reduced motion)
 * raise the intro. Safety net: if the intro never finishes, the page is shown after 7 s anyway.
 */
const boot = `try{var d=document.documentElement;d.classList.add('js');history.scrollRestoration='manual';if(location.hash==='')window.scrollTo(0,0);if(!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('loading');setTimeout(function(){if(d.classList.contains('loading')){d.classList.remove('loading');window.dispatchEvent(new Event('bc:intro'))}},7000)}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${funnel.variable} ${figtree.variable} ${statement.variable} ${serif.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        {/* Hold the first paint until the hero is fully parsed (a few ms), so the centred hero never
            paints half-built and re-centres when the rest of the HTML arrives (a layout shift). */}
        <link rel="expect" href="#hero-end" {...{ blocking: "render" }} />
      </head>
      <body>
        <IntroLoader />
        <SmoothScroll />
        <a
          href="#main"
          className="sr-only z-50 rounded-full bg-accent px-4 py-3 font-semibold text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <Header />
        {/* The page sits over the footer and lifts off it at the end (the footer is revealed, not scrolled in). */}
        <main id="main" className="relative z-10 overflow-clip rounded-b-[28px] bg-ground shadow-[0_40px_80px_-40px_rgb(15_16_18/0.5)] md:rounded-b-[48px]">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
