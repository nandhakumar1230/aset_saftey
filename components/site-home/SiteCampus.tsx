import { SiteReels } from "./SiteReels";
import { REELS } from "@/lib/site-home";

/** "Campus life at ASET college" (live "Aset life"). */
export function SiteCampus() {
  return (
    <section className="campus" id="campus-life">
      <h2 className="campus__title">CAMPUS LIFE AT ASET college</h2>
      <SiteReels reels={REELS} />
    </section>
  );
}
