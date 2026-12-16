"use client";

import { useEffect, useState } from "react";

/** "Scroll" hint at the bottom of the landing hero: a mouse with a moving wheel; fades once the page moves. */
export function ScrollCue() {
  const [gone, setGone] = useState(false);
  useEffect(() => {
    const onScroll = () => setGone(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <a className={`lp-cue${gone ? " is-gone" : ""}`} href="#stats" aria-label="Scroll down">
      <span className="lp-cue__mouse" aria-hidden="true">
        <span className="lp-cue__wheel" />
      </span>
      <span className="lp-cue__label">Scroll</span>
    </a>
  );
}
