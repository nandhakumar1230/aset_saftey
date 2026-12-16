import type { Metadata } from "next";
import { PageMain } from "@/components/PageMain";
import { SCENE_CREDITS } from "@/lib/courses/credits";
import { DEPARTMENTS } from "@/lib/courses";
import { pageMeta } from "@/lib/meta";
import "@/app/styles/pages/about.css";
import "@/app/styles/pages/site-pages.css";

export const metadata: Metadata = pageMeta("Credits | ASET College", "Credits for the third-party 3D models used on the ASET College website.", "/credits");

/** Credits: the attribution the CC BY 4.0 3D models require, kept on this one page (linked only from the sitemap). */
export default function CreditsPage() {
  return (
    <PageMain css="about" bodyClass="sp-page sp-compact">
      <section className="ab-section" aria-labelledby="credits-title">
        <div className="ab-wrap sp-credits">
          <header className="ab-head">
            <p className="ab-eyebrow">3D models</p>
            <h1 className="ab-title" id="credits-title">
              Credits
            </h1>
          </header>
          {Object.entries(SCENE_CREDITS).map(([path, c]) => (
            <section key={path} aria-labelledby={`credits-${path.slice(1)}`}>
              <h2 id={`credits-${path.slice(1)}`}>{DEPARTMENTS.find((d) => d.href === path)?.label ?? path}</h2>
              <ul>
                {c.models.map((m) => (
                  <li key={m.url}>
                    <a href={m.url} target="_blank" rel="noopener">
                      “{m.title}”
                    </a>{" "}
                    by{" "}
                    <a href={m.profile} target="_blank" rel="noopener">
                      {m.author}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <p>
            These models are licensed under{" "}
            <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">
              Creative Commons Attribution 4.0 (CC BY 4.0)
            </a>
            . They have been modified: repainted in ASET livery and placed in our scenes.
          </p>
        </div>
      </section>
    </PageMain>
  );
}
