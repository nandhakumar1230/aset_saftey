import { HomeStories, type Story } from "./HomeStories";

/** Alumni success stories (layered carousel). */
export function HomeStoriesSection({ title = "Success Stories", stories, className = "" }: { title?: string; stories: Story[]; className?: string }) {
  return (
    <section className={`hs ${className}`} id="placements">
      <h2 className="hs__title">{title}</h2>
      <HomeStories stories={stories} />
    </section>
  );
}
