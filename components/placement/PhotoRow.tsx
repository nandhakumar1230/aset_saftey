"use client";

import { GALLERY, galleryImage } from "@/lib/about/gallery";
import { Carousel } from "@/components/about/Carousel";

/** A flowing row of captioned campus photos (the About gallery's curated Drive photos). */
export function PhotoRow({ slots, label }: { slots: string[]; label: string }) {
  const items = slots.map((s) => GALLERY.find((g) => g.slot === s)).filter((g): g is NonNullable<typeof g> => Boolean(g) && !g!.video);
  return (
    <Carousel
      label={label}
      items={items}
      getKey={(g) => g.slot}
      renderItem={(g) => (
        <figure className="ab-media pl-photo">
          <img src={galleryImage(g).sm} alt={g.alt} width={640} height={Math.round((640 * g.h) / g.w)} loading="lazy" draggable={false} />
          <figcaption>{g.alt}</figcaption>
        </figure>
      )}
    />
  );
}
