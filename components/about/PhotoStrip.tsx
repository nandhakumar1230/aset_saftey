"use client";

import Link from "next/link";
import { GALLERY, STRIPS, galleryImage, type GalleryItem } from "@/lib/about/gallery";
import { Carousel } from "./Carousel";

/** "Photos and Videos" on the Overview and Campuses pages: a flowing carousel of campus photos, linking to the gallery. */
export function PhotoStrip({ set }: { set: keyof typeof STRIPS }) {
  const items = STRIPS[set].map((slot) => GALLERY.find((g) => g.slot === slot)!);
  if (set === "overview") {
    const campusPhotos: GalleryItem[] = [
      { slot: "flying-facility", cat: "campus", alt: "ASET aviation facility with aircraft", w: 562, h: 316 },
      { slot: "institute-building", cat: "campus", alt: "ASET Institute of Technology building", w: 518, h: 298 },
      { slot: "campus-building", cat: "campus", alt: "ASET campus building and grounds", w: 426, h: 285 },
    ];
    items.push(...campusPhotos);
  }
  return (
    <section className="ab-section ab-strip" aria-labelledby="ab-strip-title">
      <div className="ab-wrap ab-strip__head" data-reveal="up">
        <p className="ab-eyebrow">Life at ASET</p>
        <h2 className="ab-title ab-title--sm" id="ab-strip-title">
          Photos and Videos
        </h2>
        <Link className="ab-arrow" href="/about/campus-life#gallery">
          See campus life <span aria-hidden="true">→</span>
        </Link>
      </div>
      <Carousel
        label="Photos from campus life"
        items={items}
        getKey={(g) => g.slot}
        renderItem={(g, _i, clone) => (
          <Link className="ab-media" href="/about/campus-life#gallery" tabIndex={clone ? -1 : undefined} aria-label={`${g.alt} (open the campus life gallery)`} draggable={false}>
            <img src={galleryImage(g).sm} alt={g.alt} width={640} height={Math.round((640 * g.h) / g.w)} loading="lazy" draggable={false} />
          </Link>
        )}
      />
    </section>
  );
}
