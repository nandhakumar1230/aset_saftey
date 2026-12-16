import { optimizedImageWidth } from "@/lib/optimized-image-widths";
import type { Metadata } from "next";
import { PageMain } from "@/components/PageMain";
import { AboutHero } from "@/components/about/AboutHero";
import { CtaBand } from "@/components/about/CtaBand";
import { Head } from "@/components/about/Head";
import { JsonLd } from "@/components/about/JsonLd";
import { events as e } from "@/lib/site-pages/student";
import { CALL, breadcrumbJsonLd } from "@/lib/site-pages/shared";
import { pageMeta } from "@/lib/meta";
import "@/app/styles/pages/about.css";
import "@/app/styles/pages/site-pages.css";

export const metadata: Metadata = pageMeta(e.meta.title, e.meta.description, "/student/events");

/** Student Events: the work-hard, play-hard philosophy, the management's events calendar, the ten events and the exchange programme. */
export default function StudentEventsPage() {
  return (
    <PageMain css="about" bodyClass="sp-page">
      <JsonLd data={breadcrumbJsonLd([["Student Events", "/student/events"]])} />
      <AboutHero {...e.hero} photo="sp-hero-events" />

      <section className="ab-section ab-section--tint" aria-labelledby="ev-quote-title">
        <div className="ab-wrap">
          <h2 className="fm-sr" id="ev-quote-title">
            A Vibrant Events Calendar
          </h2>
          <figure className="sp-quote" data-reveal="up">
            <svg viewBox="0 0 48 36" aria-hidden="true">
              <path d="M0 36V22C0 9 7 2 19 0l2 5c-7 2-10 6-10 12h9v19zm27 0V22C27 9 34 2 46 0l2 5c-7 2-10 6-10 12h9v19z" />
            </svg>
            <blockquote>
              <p>{e.quote}</p>
            </blockquote>
            <figcaption>The Management, ASET Group of Institutions</figcaption>
          </figure>
        </div>
      </section>

      <section className="ab-section" id="events" aria-labelledby="ev-cal-title">
        <div className="ab-wrap">
          <Head title={e.calendar.title} id="ev-cal-title" eyebrow="Round the year" />
          <ol className="sp-events" data-stagger="60">
            {e.calendar.items.map((it, i) => (
              <li key={it.title} className="sp-event" data-reveal="up">
                <img src={`/assets/img/about-g-${it.photo}-sm.webp`} alt={it.alt} width={640} height={427} loading="lazy" />
                <div className="sp-event__body">
                  <span className="sp-event__n" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="sp-event__title">{it.title}</h3>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="ab-section ab-section--tint" aria-labelledby="ev-exchange-title">
        <div className="ab-wrap">
          <Head title={e.exchange.title} id="ev-exchange-title" eyebrow="Beyond the campus" intro={e.exchange.text} />
          <figure className="sp-photo sp-photo--tall" data-reveal="up">
            <img
              src={`/assets/img/${e.exchange.photo.src}.webp`}
              srcSet={`/assets/img/${e.exchange.photo.src}-640.webp 640w, /assets/img/${e.exchange.photo.src}.webp ${optimizedImageWidth(`/assets/img/${e.exchange.photo.src}.webp`, e.exchange.photo.w)}w`}
              sizes="(max-width: 809px) 100vw, 560px"
              alt={e.exchange.photo.alt}
              width={e.exchange.photo.w}
              height={e.exchange.photo.h}
              loading="lazy"
            />
          </figure>
        </div>
      </section>

      <CtaBand
        title="Campus life at ASET"
        heading="Learn, lead and have fun"
        text="From freshers’ day to FUSION, there is always something happening on campus. Come and see for yourself."
        primary={{ label: "Apply for 2026 - 27", href: "/admission/apply" }}
        secondary={CALL}
      />
    </PageMain>
  );
}
