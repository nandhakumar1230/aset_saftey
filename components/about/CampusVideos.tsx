"use client";

import { useState } from "react";
import { INSTAGRAM_PROFILE, YOUTUBE_CHANNEL, instagramEmbed, instagramUrl, youtubeEmbed, youtubeUrl, type Reel, type YouTubeVideo } from "@/lib/about/videos";
import { PlayLink, VideoDialog, type PlayTarget } from "./VideoDialog";

const FIRST = 8;

function Play() {
  return (
    <span className="ab-vid__play" aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <path d="M8 5v14l11-7z" />
      </svg>
    </span>
  );
}

/** Repeated titles get "(2 of 6)", so every play button has its own name. */
function numbered<T extends { title: string }>(list: T[]) {
  const total = new Map<string, number>();
  list.forEach((v) => total.set(v.title, (total.get(v.title) ?? 0) + 1));
  const seen = new Map<string, number>();
  return list.map((v) => {
    const n = (seen.get(v.title) ?? 0) + 1;
    seen.set(v.title, n);
    return { ...v, label: total.get(v.title)! > 1 ? `${v.title} (${n} of ${total.get(v.title)})` : v.title };
  });
}

/**
 * Campus Life videos: ASET's YouTube videos and Instagram reels as poster grids (the first eight, then "Show all").
 * A poster plays its video in a modal player; nothing from YouTube or Instagram loads until then. Without scripts
 * every poster shows and links to the video.
 */
export function CampusVideos({ youtube, reels }: { youtube: YouTubeVideo[]; reels: Reel[] }) {
  const [target, setTarget] = useState<PlayTarget | null>(null);
  const [allYt, setAllYt] = useState(false);
  const [allIg, setAllIg] = useState(false);
  const ig = numbered(reels);
  return (
    <div className="ab-vids">
      <div className="ab-vids__block">
        <div className="ab-vids__head">
          <h3 className="ab-vids__title">On YouTube</h3>
          <a className="ab-arrow" href={YOUTUBE_CHANNEL} target="_blank" rel="noopener noreferrer">
            @asetcollege <span aria-hidden="true">↗</span>
          </a>
        </div>
        <ul className={`ab-vids__grid ab-vids__grid--yt${allYt ? " is-all" : ""}`} id="vids-yt">
          {youtube.map((v) => (
            <li key={v.id}>
              <PlayLink className="ab-vid" target={{ title: v.title, embed: youtubeEmbed(v.id), href: youtubeUrl(v.id), kind: "youtube" }} onPlay={setTarget}>
                <span className="ab-vid__img">
                  <img src={`/assets/img/cl-yt-${v.id}.webp`} alt="" width={480} height={360} loading="lazy" />
                  <Play />
                </span>
                <span className="ab-vid__name">
                  <span className="ab-sr">Play video: </span>
                  {v.title}
                </span>
              </PlayLink>
            </li>
          ))}
        </ul>
        {youtube.length > FIRST && (
          <button type="button" className="ab-btn ab-btn--line ab-vids__more" aria-expanded={allYt} aria-controls="vids-yt" onClick={() => setAllYt(!allYt)}>
            {allYt ? "Show fewer" : `Show all ${youtube.length} videos`}
          </button>
        )}
      </div>

      <div className="ab-vids__block">
        <div className="ab-vids__head">
          <h3 className="ab-vids__title">On Instagram</h3>
          <a className="ab-arrow" href={INSTAGRAM_PROFILE} target="_blank" rel="noopener noreferrer">
            @aset_college <span aria-hidden="true">↗</span>
          </a>
        </div>
        <ul className={`ab-vids__grid ab-vids__grid--ig${allIg ? " is-all" : ""}`} id="vids-ig">
          {ig.map((r) => (
            <li key={r.id}>
              <PlayLink
                className="ab-vid ab-vid--ig"
                target={{ title: r.label, embed: instagramEmbed(r), href: instagramUrl(r), kind: "instagram" }}
                onPlay={setTarget}
              >
                <span className="ab-vid__img">
                  <img src={`/assets/img/about-g-${r.poster}-sm.webp`} alt="" width={640} height={427} loading="lazy" />
                  <span className="ab-vid__badge">Reel</span>
                  <Play />
                </span>
                <span className="ab-vid__name">
                  <span className="ab-sr">Play Instagram reel: </span>
                  {r.label}
                </span>
              </PlayLink>
            </li>
          ))}
        </ul>
        {reels.length > FIRST && (
          <button type="button" className="ab-btn ab-btn--line ab-vids__more" aria-expanded={allIg} aria-controls="vids-ig" onClick={() => setAllIg(!allIg)}>
            {allIg ? "Show fewer" : `Show all ${reels.length} reels`}
          </button>
        )}
      </div>
      <VideoDialog target={target} onClose={() => setTarget(null)} />
    </div>
  );
}
