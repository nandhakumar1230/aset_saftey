import { SiteMouRows } from "./SiteMouRows";
import { MOU_ROWS } from "@/lib/site-home";

/** "MoUs with ASET": title pill, dashed divider and three scroll-driven logo rows. */
export function SiteMous() {
  return (
    <section className="mou">
      <div className="mou__head">
        <div className="mou__pill">
          <h2 className="mou__title">
            MOUs <mark>WITH</mark> ASET
          </h2>
        </div>
      </div>
      <hr className="mou__rule" />
      <SiteMouRows rows={MOU_ROWS} />
    </section>
  );
}
