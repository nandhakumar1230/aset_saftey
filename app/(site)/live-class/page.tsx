import type { Metadata } from "next";
import { PageMain } from "@/components/PageMain";
import { LiveClassBoard } from "@/components/live-class/LiveClassBoard";
import { pageMeta } from "@/lib/meta";
import "@/app/styles/pages/about.css";
import "@/app/styles/pages/live-class.css";

export const metadata: Metadata = pageMeta(
  "Live Class | ASET College",
  "Start or join live Google Meet classes at ASET College.",
  "/live-class",
);

/** Standalone Live Class page (/live-class), decoupled from main navigation. */
export default function LiveClassPage() {
  return (
    <PageMain css="about">
      <section className="lc-page" aria-label="Live classes">
        <LiveClassBoard />
      </section>
    </PageMain>
  );
}
