"use client";

import { useState } from "react";
import type { PhotoCard } from "@/lib/about/campus-life";
import { instagramEmbed, instagramUrl } from "@/lib/about/videos";
import { Carousel } from "./Carousel";
import { PlayLink, VideoDialog, type PlayTarget } from "./VideoDialog";

/**
 * Cards led by a gallery photo (about-g-<photo>-sm.webp), flowing as a carousel. A card with a `reel` plays that
 * Instagram video in the modal player, its photo serving as the poster.
 */
export function PhotoCards({ cards, label }: { cards: PhotoCard[]; label: string }) {
  const [target, setTarget] = useState<PlayTarget | null>(null);
  return (
    <>
      <Carousel
        label={label}
        className="ab-car--cards"
        items={cards}
        getKey={(c) => c.title}
        speed={22}
        renderItem={(c, _i, clone) => {
          const img = (
            <img src={`/assets/img/about-g-${c.photo}-sm.webp`} alt={c.reel ? "" : c.alt} width={640} height={427} loading="lazy" draggable={false} />
          );
          return (
            <div className="ab-pcard">
              {c.reel ? (
                <PlayLink
                  className="ab-pcard__play"
                  target={{ title: c.title, embed: instagramEmbed(c.reel), href: instagramUrl(c.reel), kind: "instagram" }}
                  onPlay={setTarget}
                  tabIndex={clone ? -1 : undefined}
                >
                  {img}
                  <span className="ab-vid__play" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </span>
                  <span className="ab-sr">Play the {c.title} video on Instagram</span>
                </PlayLink>
              ) : (
                img
              )}
              <h3 className="ab-card__title">{c.title}</h3>
              <p className="ab-card__text">{c.text}</p>
            </div>
          );
        }}
      />
      <VideoDialog target={target} onClose={() => setTarget(null)} />
    </>
  );
}
