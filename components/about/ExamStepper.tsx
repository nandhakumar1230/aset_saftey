"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type Step = { step: string; title: string; text: string };

/**
 * "A semester with the Exam Cell": a horizontal stepper. On wide screens the section pins (about 100vh plus
 * 15vh per step) with its heading, and the cards slide along a track: the active one in the middle, its
 * neighbours dimmed at the sides. Clicking a step jumps to it. Phones (and reduced motion) get a plain list.
 */
export function ExamStepper({ steps, head }: { steps: Step[]; head: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const wide = window.matchMedia("(min-width: 810px) and (prefers-reduced-motion: no-preference)");
    let raf = 0;
    const update = () => {
      raf = 0;
      if (!wide.matches) return;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
      setActive(Math.min(steps.length - 1, Math.floor(p * steps.length)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onMode = () => {
      setPinned(wide.matches);
      update();
    };
    onMode();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    wide.addEventListener("change", onMode);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      wide.removeEventListener("change", onMode);
      cancelAnimationFrame(raf);
    };
  }, [steps.length]);

  const go = (i: number) => {
    setActive(i);
    const el = ref.current;
    if (!pinned || !el) return;
    const span = el.offsetHeight - window.innerHeight;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + ((i + 0.5) / steps.length) * span, behavior: "smooth" });
  };

  return (
    <div ref={ref} className={`ab-stepper${pinned ? " is-pinned" : ""}`} style={pinned ? { height: `calc(100vh + ${steps.length * 15}vh)` } : undefined}>
      <div className="ab-stepper__stick">
        {head}
        <ol className="ab-stepper__rail" style={{ ["--k" as string]: steps.length > 1 ? active / (steps.length - 1) : 0 }}>
          {steps.map((s, i) => (
            <li key={s.title} className={i === active ? "is-active" : i < active ? "is-done" : undefined}>
              <button type="button" onClick={() => go(i)} aria-current={i === active ? "step" : undefined}>
                <span className="ab-stepper__dot">{i + 1}</span>
                <span className="ab-stepper__label">{s.step}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className="ab-stepper__view">
          <div className="ab-stepper__track" style={{ ["--a" as string]: active }}>
            {steps.map((s, i) => (
              <article
                key={s.title}
                className={`ab-stepper__card${i === active ? " is-active" : ""}`}
                aria-hidden={pinned && i !== active ? true : undefined}
                onClick={() => i !== active && go(i)}
              >
                <span className="ab-stepper__n">{String(i + 1).padStart(2, "0")}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
