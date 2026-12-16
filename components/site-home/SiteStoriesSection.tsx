import { SiteStories } from "./SiteStories";
import { STORIES } from "@/lib/site-home";

/** "Real success stories" (live "Testimonials"). */
export function SiteStoriesSection() {
  return (
    <section className="hs" id="placements">
      <h2 className="hs__title">Real Success Stories</h2>
      <SiteStories stories={STORIES} />
    </section>
  );
}
