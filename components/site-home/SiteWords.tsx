import { Fragment } from "react";

/**
 * Splits text into .wb word spans for the desktop blur-in (SiteBlurWords). Lines are joined with
 * hard breaks, matching the live site's line breaks.
 */
export function Words({ lines, blocks = false, single = false }: { lines: string[]; blocks?: boolean; single?: boolean }) {
  // Word spans exist for the desktop blur-in only. Below 1200px live's text is plain, and a run of word
  // spans can wrap a hair earlier than plain text, so the plain line is rendered too (CSS shows one of them).
  const words = (line: string) => (
    <>
      {!single && <span className="wt-plain">{line}</span>}
      <span className={single ? "wt-split wt-split--single" : "wt-split"}>
        {line.split(" ").map((w, i) => (
          <Fragment key={i}>
            {i > 0 && " "}
            <span className="wb">{w}</span>
          </Fragment>
        ))}
      </span>
    </>
  );
  // `blocks`: each line is its own block (span.wl), as on live where every line is a separate paragraph;
  // this matters for text-wrap: balance, which works line by line there.
  if (blocks)
    return (
      <>
        {lines.map((line, l) => (
          <span key={l} className="wl">
            {words(line)}
          </span>
        ))}
      </>
    );
  return (
    <>
      {lines.map((line, l) => (
        <Fragment key={l}>
          {l > 0 && <br />}
          {words(line)}
        </Fragment>
      ))}
    </>
  );
}
