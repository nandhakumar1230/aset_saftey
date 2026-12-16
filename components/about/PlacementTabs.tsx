"use client";

import { useState } from "react";
import type { Story } from "@/components/HomeStories";
import type { Department, VideoTestimonial } from "@/lib/testimonials";
import { Carousel } from "./Carousel";

/**
 * The video wall as a flowing carousel of tall cards: each shows its poster until tapped, then plays inline
 * with sound (one at a time, and the carousel holds still while it plays).
 */
function VideoWall({ videos, label }: { videos: VideoTestimonial[]; label: string }) {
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

/** Placement: Aviation · Logistics · Industrial Safety tabs, each with its written stories and video wall. */
export function PlacementTabs({
  tabs,
  stories,
  videos,
}: {
  tabs: readonly { key: Department; label: string }[];
  stories: Record<Department, Story[]>;
  videos: Record<Department, VideoTestimonial[]>;
}) {
  const [active, setActive] = useState<Department>(tabs[0].key);
  return (
    <div className="ab-ptabs">
      <div className="ab-ptabs__list" role="tablist" aria-label="Department">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            id={`ptab-${t.key}`}
            aria-selected={active === t.key}
            aria-controls={`ppanel-${t.key}`}
            className={active === t.key ? "is-active" : undefined}
            onClick={() => setActive(t.key)}
            tabIndex={active === t.key ? 0 : -1}
            onKeyDown={(e) => {
              if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
              const i = tabs.findIndex((x) => x.key === active);
              const n = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length].key;
              setActive(n);
              document.getElementById(`ptab-${n}`)?.focus();
            }}
          >
            {t.label}
            <span className="ab-ptabs__count">{stories[t.key].length}</span>
          </button>
        ))}
      </div>
      {tabs.map((t) => (
        <div key={t.key} id={`ppanel-${t.key}`} role="tabpanel" aria-labelledby={`ptab-${t.key}`} hidden={active !== t.key} className="ab-ptabs__panel">
          <ul className="ab-stories">
            {stories[t.key].map((s) => (
              <li key={s.name} className="ab-story">
                <img className="ab-story__photo" src={s.photo} alt={s.name} loading="lazy" />
                <blockquote className="ab-story__quote">{s.quote}</blockquote>
                <div className="ab-story__who">
                  <p className="ab-story__name">{s.name}</p>
                  <p className="ab-story__org">{s.org}</p>
                  {s.logo && <img className="ab-story__logo" src={s.logo} alt={`${s.org} logo`} loading="lazy" />}
                </div>
              </li>
            ))}
          </ul>
          {videos[t.key].length > 0 && (
            <>
              <h3 className="ab-ptabs__vtitle">Video testimonials</h3>
              <VideoWall key={t.key} videos={videos[t.key]} label={`${t.label} video testimonials`} />
            </>
          )}
        </div>
      ))}
    </div>
  );
}
