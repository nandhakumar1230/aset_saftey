import type { Metadata } from "next";
import { Suspense } from "react";
import { Analytics } from "@/components/Analytics";
import { ChatWidget } from "@/components/ChatWidget";
import { CounsellingPopup } from "@/components/CounsellingPopup";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { RibbonBackground } from "@/components/RibbonBackground";
import { SideTabs } from "@/components/SideTabs";
import { SiteEffects } from "@/components/SiteEffects";
import { LiveClassBanner } from "@/components/live-class/LiveClassBanner";
import { SmoothScroll } from "@/components/SmoothScroll";
import { pageMeta } from "@/lib/meta";
import { Antonio, Noto_Serif } from "next/font/google";
import "../globals.css";

// The two web fonts the pages use, self-hosted and preloaded by next/font (no render-blocking requests to
// Google), with size-matched fallbacks so text doesn't shift when they arrive. tokens.css reads the variables.
const antonio = Antonio({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-antonio", display: "swap" });
const notoSerif = Noto_Serif({ subsets: ["latin"], weight: ["400", "500", "600", "700"], style: ["normal", "italic"], variable: "--font-noto-serif", display: "swap", preload: false });

export const metadata: Metadata = pageMeta();

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`no-js ${antonio.variable} ${notoSerif.variable}`} suppressHydrationWarning>
      <head>
        <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-TPKVQKQ8" />
        <script dangerouslySetInnerHTML={{ __html: `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date());` }} />
        {/* Scroll reveals start hidden only once JS runs (`js`); without it every section shows as is. */}
        <script dangerouslySetInnerHTML={{ __html: `document.documentElement.classList.replace("no-js","js")` }} />
      </head>
      <body>
        <RibbonBackground />
        <Header />
        {children}
        <Footer />
        <SideTabs />
        <LiveClassBanner />
        <CounsellingPopup />
        <SmoothScroll />
        <SiteEffects />
        <ChatWidget />
        {/* Reads the URL's search params, so it sits in its own Suspense boundary to keep pages static. */}
        <Suspense fallback={null}>
          <Analytics />
        </Suspense>
      </body>
    </html>
  );
}
