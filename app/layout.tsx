import type { Metadata, Viewport } from "next";
import { Anybody, Hanken_Grotesk, Martian_Mono } from "next/font/google";
import "./globals.css";
import Cosmos from "@/components/Cosmos";
import Foot from "@/components/Foot";
import Jump from "@/components/Jump";
import Nav from "@/components/Nav";
import SmoothScroll from "@/components/SmoothScroll";
import { SITE } from "@/lib/site";

const display = Anybody({ subsets: ["latin"], axes: ["wdth"], variable: "--font-display" });
const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-body" });
const mono = Martian_Mono({ subsets: ["latin"], axes: ["wdth"], variable: "--font-mono" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "K. M. Azizullah Tanim · Odoo and full stack developer",
  description:
    "Software developer in Dhaka. Client work on every Odoo version from 15 to 20, plus web, mobile and AI apps I build and release myself.",
  authors: [{ name: "K. M. Azizullah Tanim" }],
  alternates: { canonical: "./" }, // resolves against metadataBase to each page's own URL
  openGraph: {
    title: "K. M. Azizullah Tanim · Software developer",
    description: "Odoo 15 to 20 client work, own web, mobile and AI apps, teaching and research.",
    type: "website",
    siteName: "K. M. Azizullah Tanim",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#05070b", colorScheme: "dark light" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the inline script adds "js"/"flown"/data-theme before React loads, and browser
    // extensions add attributes to <html>/<body>; both differ from the server HTML on purpose
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* the deployed commit, so the release script can tell when this build is live */}
        <meta name="x-build" content={process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "local"} />
        <script dangerouslySetInnerHTML={{ __html: "var d=document.documentElement;d.classList.add('js');var t;try{t=localStorage.getItem('theme')}catch(e){}if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';d.dataset.theme=t;if(location.search.includes('flown'))d.classList.add('flown');try{if(sessionStorage.getItem('booted'))d.classList.add('booted');sessionStorage.setItem('booted','1')}catch(e){}" }} />
      </head>
      <body suppressHydrationWarning>
        <a className="skip" href="#main">Skip to content</a>
        <Cosmos />
        <Nav />
        <main className="cloth" id="main">{children}</main>
        <Foot />
        <SmoothScroll />
        <Jump />
      </body>
    </html>
  );
}
