type Link = { label: string; href: string; external?: boolean };

/**
 * The counselling band that ends every About page (id="counselling": the header's Contact button and the
 * footer's "Let's talk" land here). The wireframe's section title is the band's eyebrow.
 */
export function CtaBand({ title, heading, text, lines, primary, secondary }: { title: string; heading: string; text: string; lines?: string[]; primary: Link; secondary: Link }) {
  return (
    <section className="ab-section ab-cta-wrap" id="counselling" aria-labelledby="ab-cta-title">
      <div className="ab-wrap">
        <div className="ab-cta" data-reveal="up">
          <p className="ab-eyebrow ab-cta__kicker">{title}</p>
          <h2 className="ab-cta__title" id="ab-cta-title">
            {heading}
          </h2>
          <p className="ab-cta__text">{text}</p>
          {lines && (
            <p className="ab-cta__lines">
              {lines.map((l) => (
                <span key={l}>{l}</span>
              ))}
            </p>
          )}
          <div className="ab-btns">
            {[primary, secondary].map((b, i) => (
              <a
                key={b.label}
                className={i === 0 ? "ab-btn ab-btn--white" : "ab-btn ab-btn--ghost"}
                href={b.href}
                {...(b.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                {b.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
