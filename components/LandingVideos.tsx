"use client";

import { useState } from "react";
import { FlowRow } from "./FlowRow";
import type { Course } from "@/lib/courses/types";

/**
 * Video testimonials: tall rounded cards in a slowly flowing row (FlowRow). Tapping one plays it inline with
 * sound, in the copy of the card that was tapped, and the row holds still until it ends: a self-hosted clip
 * (`src`; nothing downloads before the tap) or YouTube (youtube-nocookie). One plays at a time. A card with
 * neither shows its poster (or a plain panel) and "Coming soon".
 */
export function LandingVideos({ videos, title = "VIDEO TESTIMONIALS" }: { videos: NonNullable<Course["videos"]>; title?: string }) {
  const [playing, setPlaying] = useState<{ i: number; copy: number } | null>(null);
  return (
    <section className="lp-videos" id="videos" aria-labelledby="videos-title">
      <h2 className="lp-title" id="videos-title">
        {title}
      </h2>
      <FlowRow
        className="lp-videos__row"
        label={`${title.charAt(0)}${title.slice(1).toLowerCase()}: flowing row`}
        count={videos.length}
        hold={playing !== null}
        render={(i, copy) => {
          const v = videos[i];
          const poster = v.poster ?? (v.youtubeId ? `https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg` : undefined);
          const playable = Boolean(v.src || v.youtubeId);
          const here = playing?.i === i && playing.copy === copy;
          return (
            <div className="lp-video">
              {here && v.src ? (
                <video src={v.src} poster={poster} controls autoPlay playsInline onEnded={() => setPlaying(null)} aria-label={v.title} />
              ) : here && v.youtubeId ? (
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${v.youtubeId}?autoplay=1&rel=0&playsinline=1`}
                  title={v.title}
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <button
                  type="button"
                  className="lp-video__card"
                  disabled={!playable}
                  tabIndex={copy === 1 ? undefined : -1}
                  onClick={() => setPlaying({ i, copy })}
                  aria-label={playable ? `Play: ${v.title}` : `${v.title} (coming soon)`}
                >
                  {poster && <img src={poster} alt="" loading="lazy" draggable={false} />}
                  <span className="lp-video__play" aria-hidden="true">
                    {playable ? (
                      <svg viewBox="0 0 24 24">
                        <path d="M8 5v14l11-7z" fill="currentColor" />
                      </svg>
                    ) : (
                      "Coming soon"
                    )}
                  </span>
                </button>
              )}
            </div>
          );
        }}
      />
    </section>
  );
}
