import { optimizedImageWidth } from "@/lib/optimized-image-widths";
import type { ReactNode } from "react";

/**
 * A two-column split: prose on one side, one of asetsafety.ac.in's page posters (a designed banner with its
 * words baked in, so the alt text repeats them) on the other.
 */
export function PosterSplit({ poster, alt, children }: { poster: string; alt: string; children: ReactNode }) {
  return (
    <div className="pl-split">
      <div className="ab-prose" data-reveal="up">
        {children}
      </div>
      <figure className="pl-poster" data-reveal="up">
        <img
          src={`/assets/img/${poster}.webp`}
          srcSet={`/assets/img/${poster}-640.webp 640w, /assets/img/${poster}.webp ${optimizedImageWidth(`/assets/img/${poster}.webp`, 1600)}w`}
          sizes="(max-width: 809px) 100vw, 560px"
          alt={alt}
          width={1600}
          height={900}
          loading="lazy"
        />
      </figure>
    </div>
  );
}
