import { optimizedImageWidth } from "@/lib/optimized-image-widths";
import type { CSSProperties } from "react";
import { segmentBody, type Block } from "@/lib/blog";

/** True for a short paragraph that is bold from end to end: the source's way of stressing a key line. */
const isPull = (html: string) => /^<strong>[^<]{30,220}<\/strong>$/.test(html);

/**
 * Links whose text is just the linked site's name ("airwayindia") read as stray words: show them as "Source ↗",
 * keeping the original URL, with the site named for screen readers.
 */
const tidyLinks = (html: string) =>
  html.replace(/<a href="(https?:\/\/(?:www\.)?([^/"]+)[^"]*)"([^>]*)>([^<\s]+)<\/a>/g, (m, href: string, host: string, rest: string, text: string) =>
    host.toLowerCase().startsWith(text.toLowerCase()) ? `<a href="${href}"${rest} class="bl-src" aria-label="Source: ${host} (opens in a new tab)">Source ↗</a>` : m,
  );

const H = ({ html }: { html: string }) => <span dangerouslySetInnerHTML={{ __html: tidyLinks(html) }} />;

function renderBlock(b: Block, key: number | string, articleTitle: string) {
  switch (b.t) {
    case "h2":
      return (
        <h2 key={key} id={b.id}>
          <H html={b.html} />
        </h2>
      );
    case "h3":
      return (
        <h3 key={key} id={b.id}>
          <H html={b.html} />
        </h3>
      );
    case "p":
      return isPull(b.html) ? (
        <p key={key} className="bl-pull">
          <H html={b.html.slice(8, -9)} />
        </p>
      ) : (
        <p key={key} dangerouslySetInnerHTML={{ __html: tidyLinks(b.html) }} />
      );
    case "quote":
      return (
        <blockquote key={key} className="bl-pull">
          <H html={b.html} />
        </blockquote>
      );
    case "ul":
    case "ol": {
      const List = b.t;
      return (
        <List key={key} className={`bl-list bl-list--${b.t}`} start={b.start} style={b.start ? ({ counterReset: `bl ${b.start - 1}` } as CSSProperties) : undefined}>
          {b.items.map((it, k) => (
            <li key={k} dangerouslySetInnerHTML={{ __html: tidyLinks(it) }} />
          ))}
        </List>
      );
    }
    case "table": {
      const [head, ...rows] = b.rows;
      return (
        <div key={key} className="bl-table" role="region" aria-label="Table" tabIndex={0}>
          <table>
            <thead>
              <tr>
                {head.map((c, k) => (
                  <th key={k} scope="col" dangerouslySetInnerHTML={{ __html: c.replace(/^<strong>(.*)<\/strong>$/, "$1") }} />
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, k) => (
                <tr key={k}>
                  {r.map((c, j) => (
                    <td key={j} data-label={head[j]?.replace(/<[^>]+>/g, "")} dangerouslySetInnerHTML={{ __html: tidyLinks(c) }} />
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    case "img": {
      // A base name is one of the migrated images (640 and 1600 px versions); anything else is an address.
      const base = !/[/:.]/.test(b.src);
      return (
        <figure key={key} className="bl-figure">
          <img
            src={base ? `/assets/img/${b.src}.webp` : b.src}
            srcSet={base ? `/assets/img/${b.src}-640.webp 640w, /assets/img/${b.src}.webp ${optimizedImageWidth(`/assets/img/${b.src}.webp`, 1600)}w` : undefined}
            sizes={base ? "(max-width: 800px) 100vw, 760px" : undefined}
            width={b.w ?? undefined}
            height={b.h ?? undefined}
            alt={b.alt || `Image accompanying ${articleTitle}`}
            loading="lazy"
            decoding="async"
          />
        </figure>
      );
    }
  }
}

/**
 * An article's body: headings (anchored for the table of contents), paragraphs, lists, tables, images,
 * and collapsible FAQ accordions when an FAQ section has question headings.
 */
export function ArticleBody({ blocks, articleTitle }: { blocks: Block[]; articleTitle: string }) {
  const segments = segmentBody(blocks);
  return (
    <div className="bl-body">
      {segments.map((seg, i) => {
        if (seg.kind !== "faq") return renderBlock(seg.block, i, articleTitle);
        return (
          <section key={seg.id || i} className="faq bl-faq">
            <h2 id={seg.id} className="bl-faq__title">
              <H html={seg.titleHtml} />
            </h2>
            <div className="faq__list" data-accordion="" data-single="">
              {seg.items.map((item, idx) => {
                const bodyId = `${seg.id || "faq"}-a-${idx}`;
                return (
                  <div key={item.id || idx} className="acc-item faq__item">
                    <button className="acc-head" type="button" aria-expanded="false" aria-controls={bodyId}>
                      <span className="faq__n">{String(idx + 1).padStart(2, "0")}</span>
                      <span className="faq__q">{item.q}</span>
                      <span className="faq__plus acc-icon acc-icon--plus" aria-hidden="true">
                        <svg viewBox="0 0 12 12">
                          <path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                        </svg>
                      </span>
                    </button>
                    <div className="acc-body" id={bodyId}>
                      <div>
                        <div className="bl-faq__ans">{item.blocks.map((ab, k) => renderBlock(ab, k, articleTitle))}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
