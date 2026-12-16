"use client";

import { useState } from "react";
import { Carousel } from "@/components/about/Carousel";
import type { VideoTestimonial } from "@/lib/testimonials";

/** Video testimonials as a flowing row of tall cards: the poster until tapped, then the clip plays inline. */
export function VideoRow({ videos, label }: { videos: VideoTestimonial[]; label: string }) {
  const [playing, setPlaying] = useState<string | null>(null);
  return (
    <Carousel
      label={label}
      className="ab-car--videos"
      items={videos}
      getKey={(v) => v.src}
      paused={playing !== null}
      renderItem={(v, _i, clone) =>
        playing === v.src && !clone ? (
          <video src={v.src} poster={v.poster} controls autoPlay playsInline onEnded={() => setPlaying(null)} aria-label={v.title} />
        ) : (
          <button type="button" onClick={() => setPlaying(v.src)} aria-label={`Play: ${v.title}`} tabIndex={clone ? -1 : undefined}>
            <img src={v.poster} alt="" loading="lazy" draggable={false} />
            <span className="ab-vwall__play" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" fill="currentColor" />
              </svg>
            </span>
          </button>
        )
      }
    />
  );
}
