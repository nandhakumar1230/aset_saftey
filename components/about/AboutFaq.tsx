import { HomeFaq } from "@/components/HomeFaq";
import type { Faq } from "@/lib/about/shared";

/** The site's searchable FAQ accordion (HomeFaq) under the About eyebrow, styled in about.css. */
export function AboutFaq({ faqs, numbered = true }: { faqs: Faq[]; numbered?: boolean }) {
  return (
    <div className="ab-faq">
      <p className="ab-eyebrow ab-faq__eyebrow">Questions</p>
      <HomeFaq items={faqs} numbered={numbered} />
    </div>
  );
}
