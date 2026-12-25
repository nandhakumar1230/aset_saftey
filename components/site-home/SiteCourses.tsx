"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";

export type SiteCourse = {
  title: string;
  /** Intro paragraphs; `bold` paragraphs render inside <strong> as on the live site. */
  paragraphs: { text: string; bold?: boolean }[];
  bullets: ReactNode[];
  /** Image shown in the pointer-following preview while the item is hovered. */
  preview: string;
  /** Our Chennai department page for the course. */
  href: string;
  /** Our Coimbatore department page for the course. */
  coimbatoreHref: string;
};

function Chevron() {
  return (
    <svg className="hw-acc__chev" viewBox="0 0 24 24" fill="none" strokeWidth="1.5" aria-hidden="true">
      <path d="M6 9l6 6 6-6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Check() {
  return (
    <svg className="hw-acc__check" viewBox="0 0 24 24" fill="none" strokeWidth="1.5" aria-hidden="true">
      <path d="M7 12.5l3 3 7-7" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Preview window measured from the live site: 195x114, tilted 8deg, centred at pointer + (20, 77),
// easing towards the pointer with a ~90ms time constant; the image strip slides to the hovered course.
const PREVIEW_OFFSET = { x: 20, y: 77 };
const FOLLOW_TAU = 90;

/** "What can you study?" accordion: items toggle independently; hovering shows a course preview. */
export function SiteCourses({ courses }: { courses: SiteCourse[] }) {
  const [open, setOpen] = useState<boolean[]>(() => courses.map(() => false));
  const [hovered, setHovered] = useState<number | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const target = useRef({ x: 0, y: 0, ready: false });

  // Pointer follower (hover-capable pointers only).
  useEffect(() => {
    const el = previewRef.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const pos = { x: 0, y: 0 };
    let last = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      const t = target.current;
      if (t.ready) {
        const k = 1 - Math.exp(-(now - last) / FOLLOW_TAU);
        pos.x += (t.x - pos.x) * k;
        pos.y += (t.y - pos.y) * k;
        el.style.transform = `translate(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px)`;
      }
      last = now;
      raf = requestAnimationFrame(frame);
    };
    const onMove = (e: PointerEvent) => {
      const t = target.current;
      t.x = e.clientX + PREVIEW_OFFSET.x;
      t.y = e.clientY + PREVIEW_OFFSET.y;
      if (!t.ready) {
        pos.x = t.x;
        pos.y = t.y;
        t.ready = true;
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(frame);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="hw-acc" onPointerLeave={() => setHovered(null)}>
      {courses.map((c, i) => (
        <div
          key={c.title}
          className={open[i] ? "hw-acc__item is-open" : "hw-acc__item"}
          onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(i)}
        >
          <button
            className="hw-acc__head"
            type="button"
            aria-expanded={open[i]}
            onClick={() => setOpen((o) => o.map((v, k) => (k === i ? !v : v)))}
          >
            <h3>{c.title}</h3>
            <Chevron />
          </button>
          <div className="hw-acc__body">
            <div>
              <div className="hw-acc__inner">
                {c.paragraphs.map((p, k) => (
                  <p key={k} className="hw-acc__para">
                    {p.bold ? <strong>{p.text}</strong> : p.text}
                  </p>
                ))}
                <ul className="hw-acc__bullets">
                  {c.bullets.map((b, k) => (
                    <li key={k}>
                      <Check />
                      <p>{b}</p>
                    </li>
                  ))}
                </ul>
                <div className="hw-acc__btns">
                  <Link className="hw-acc__btn" href={c.href}>
                    <span className="hw-acc__btn-fill" aria-hidden="true" />
                    <h4>View Chennai Department</h4>
                  </Link>
                  <Link className="hw-acc__btn" href={c.coimbatoreHref}>
                    <span className="hw-acc__btn-fill" aria-hidden="true" />
                    <h4>View Coimbatore Department</h4>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
      <div className={hovered === null ? "hw-preview" : "hw-preview is-on"} ref={previewRef} aria-hidden="true">
        <div className="hw-preview__window">
          <div className="hw-preview__strip" style={{ transform: `translateY(${-(hovered ?? 0) * 114}px)` }}>
            {courses.map((c, i) => (
              <img key={i} src={c.preview} alt="" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
