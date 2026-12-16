import type { Metadata } from "next";
import Link from "next/link";
import { Antonio, Noto_Serif } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { RibbonBackground } from "@/components/RibbonBackground";
import { SiteEffects } from "@/components/SiteEffects";
import "./globals.css";

// The site has two root layouts (the public site and the admin), so unmatched addresses get this page, which
// carries the public site's header and footer itself (it is rendered without any layout).
const antonio = Antonio({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-antonio", display: "swap" });
const notoSerif = Noto_Serif({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-noto-serif", display: "swap", preload: false });

export const metadata: Metadata = {
  title: "Page not found | ASET College",
  description: "The page you are looking for does not exist.",
  robots: { index: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="en" className={`no-js ${antonio.variable} ${notoSerif.variable}`} suppressHydrationWarning>
      <head>
        <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-M3GPG3Q8" />
        <script dangerouslySetInnerHTML={{ __html: `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date());` }} />
        <script dangerouslySetInnerHTML={{ __html: `document.documentElement.classList.replace("no-js","js")` }} />
      </head>
      <body>
        <RibbonBackground />
        <Header />
        <main className="nf">
          <p className="nf__code">404</p>
          <h1 className="nf__title">Page not found</h1>
          <p className="nf__text">The page you are looking for has moved or doesn&rsquo;t exist.</p>
          <div className="nf__btns">
            <Link className="btn btn--red" href="/">
              Go to the home page
            </Link>
            <Link className="btn btn--ghost" href="/contact">
              Contact us
            </Link>
          </div>
        </main>
        <Footer />
        <SiteEffects />
      </body>
    </html>
  );
}
