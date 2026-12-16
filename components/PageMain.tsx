import type { ReactNode } from "react";

// Every page renders inside <main class="css-NAME">. Page stylesheets in app/styles/pages are
// scoped to that class, so styles from previously visited routes never leak into this one.
export function PageMain({ css, bodyClass, children }: { css: string; bodyClass?: string; children: ReactNode }) {
  return (
    <main id="main" className={bodyClass ? `css-${css} ${bodyClass}` : `css-${css}`}>
      {children}
    </main>
  );
}
