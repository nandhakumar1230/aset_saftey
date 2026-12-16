import { Fragment } from "react";

/**
 * Splits text into .wb word spans for the desktop blur-in (HomeBlurWords). Lines are joined with
 * hard breaks, matching the live site's line breaks.
 */
export function Words({ lines }: { lines: string[] }) {
  return (
    <>
      {lines.map((line, l) => (
        <Fragment key={l}>
          {l > 0 && <br />}
          {line.split(" ").map((w, i) => (
            <Fragment key={i}>
              {i > 0 && " "}
              <span className="wb">{w}</span>
            </Fragment>
          ))}
        </Fragment>
      ))}
    </>
  );
}
