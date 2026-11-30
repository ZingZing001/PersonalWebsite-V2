import { Link } from "react-router-dom";

const fmt = (d) => new Date(d).toLocaleDateString("en-NZ", { day: "numeric", month: "short", year: "numeric" });

// One post as a log entry: date, title and excerpt, then read time.
// Used on the home page, the blog index and under each post.
export const PostRow = ({ post, showImage = true }) => (
  <li className="border-b border-border">
    <Link
      to={`/blog/${post.slug}`}
      className="group grid gap-x-10 gap-y-2 py-7 md:grid-cols-[11rem_1fr_auto] md:items-start"
    >
      <time dateTime={post.date} className="readout pt-1.5 text-muted-foreground">{fmt(post.date)}</time>
      <div className="max-w-[44rem]">
        <h3 className="text-xl font-bold text-foreground transition-colors group-hover:text-primary md:text-2xl">{post.title}</h3>
        <p className="mt-2 line-clamp-2 leading-relaxed text-muted-foreground">{post.excerpt}</p>
        <p className="readout mt-3 text-muted-foreground">
          {post.readTime}
          <span className="px-2" aria-hidden="true">·</span>
          {post.tags.slice(0, 3).join(" · ")}
        </p>
      </div>
      {showImage && post.image && (
        <img
          src={post.image}
          alt=""
          loading="lazy"
          className="hidden aspect-[4/3] w-44 rounded-[2px] border border-border object-cover md:block"
        />
      )}
    </Link>
  </li>
);
