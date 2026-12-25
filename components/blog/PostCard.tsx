import { optimizedImageWidth } from "@/lib/optimized-image-widths";
import Link from "next/link";
import { formatDate, type PostCard as Card } from "@/lib/blog";

/** A blog card: image, category, title, date, reading time and excerpt. The whole card is the link. */
export function PostCard({ post, heading = "h3", eager = false, basePath = "/blog" }: { post: Card; heading?: "h2" | "h3"; eager?: boolean; basePath?: string }) {
  const Title = heading;
  return (
    <article className="bl-card">
      {post.hero ? (
        <div className="bl-card__img">
          <img
            src={`/assets/img/${post.hero}-640.webp`}
            srcSet={`/assets/img/${post.hero}-640.webp 640w, /assets/img/${post.hero}.webp ${optimizedImageWidth(`/assets/img/${post.hero}.webp`, 1600)}w`}
            sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 400px"
            alt={post.coverAlt?.trim() || `Image accompanying ${post.title}`}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
          />
        </div>
      ) : (
        post.cover && (
          <div className="bl-card__img">
            <img src={post.cover} alt={post.coverAlt?.trim() || `Image accompanying ${post.title}`} loading={eager ? "eager" : "lazy"} decoding="async" />
          </div>
        )
      )}
      <div className="bl-card__body">
        <p className="bl-card__cat">{post.category}</p>
        <Title className="bl-card__title">
          <Link href={`${basePath}/${post.slug}`} prefetch={false}>
            {post.title}
          </Link>
        </Title>
        <p className="bl-card__meta">
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          <span aria-hidden="true">·</span>
          <span>{post.minutes} min read</span>
        </p>
        <p className="bl-card__excerpt">{post.excerpt}</p>
      </div>
    </article>
  );
}

