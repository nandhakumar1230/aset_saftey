"use client";

import { useEffect, useRef, type ReactNode } from "react";

export type PlayTarget = { title: string; embed: string; href: string; kind: "youtube" | "instagram" };

/**
 * A modal player (native <dialog>: Escape closes it and focus returns to the button that opened it). The iframe is
 * created only when a video is chosen, so no YouTube or Instagram code loads before that.
 */
export function VideoDialog({ target, onClose }: { target: PlayTarget | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (target && !d.open) d.showModal();
    if (!target && d.open) d.close();
  }, [target]);
  return (
    <dialog
      ref={ref}
      className={`ab-player${target?.kind === "instagram" ? " ab-player--ig" : ""}`}
      aria-label={target ? `Video: ${target.title}` : "Video"}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {target && (
        <div className="ab-player__box">
          <div className="ab-player__frame">
            <iframe
              src={target.embed}
              title={target.title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
          <div className="ab-player__bar">
            <p>{target.title}</p>
            <a href={target.href} target="_blank" rel="noopener noreferrer">
              Open on {target.kind === "youtube" ? "YouTube" : "Instagram"}
            </a>
            <button type="button" onClick={onClose} autoFocus>
              Close
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}

/** A poster that plays its video in the dialog; without scripts it is a plain link to the video. */
export function PlayLink({
  target,
  onPlay,
  className,
  tabIndex,
  children,
}: {
  target: PlayTarget;
  onPlay: (t: PlayTarget) => void;
  className?: string;
  tabIndex?: number;
  children: ReactNode;
}) {
  return (
    <a
      href={target.href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      tabIndex={tabIndex}
      aria-haspopup="dialog"
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        onPlay(target);
      }}
    >
      {children}
    </a>
  );
}
