import { Marquee } from "./Marquee";

/** Full-width white band with an endless, hover-pausing row of partner logos (wireframe logo strips). */
export function LogoStrip({ logos, label, reverse }: { logos: { name: string; src: string }[]; label: string; reverse?: boolean }) {
  return (
    <section className="lp-logos" aria-label={label}>
      <Marquee
        className="marquee marquee--fade lp-logos__track"
        speed={55}
        data-pause-hover=""
        data-direction={reverse ? "right" : undefined}
      >
        {logos.map((l) => (
          <span key={l.name} className="lp-logos__item">
            <img src={l.src} alt={l.name} />
          </span>
        ))}
      </Marquee>
    </section>
  );
}
