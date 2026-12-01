import { Link } from "react-router-dom";

const fmt = (d) => new Date(d).toLocaleDateString("en-NZ", { day: "numeric", month: "short", year: "numeric" });

// Stand-in for a post without a photo: a recorder trace on graph paper.
const TraceTile = () => (
  <div
    aria-hidden="true"
    className="flex aspect-square w-full items-center self-start rounded-[2px] border border-border bg-card px-2 md:aspect-[4/3] md:w-44"
  >
    <svg viewBox="0 0 100 40" className="w-full" preserveAspectRatio="none">
      <path d="M0,20 L30,20 L34,8 L38,32 L42,14 L46,24 L50,20 L70,20 L73,13 L76,27 L79,20 L100,20" fill="none" className="stroke-foreground" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      <circle cx="100" cy="20" r="2.5" className="fill-live" />
    </svg>
  </div>
);

// One post as a log entry: date, title and excerpt, then read time.
// Used on the home page, the blog index and under each post.
export const PostRow = ({ post, showImage = true }) => (
  <li className="border-b border-border">
    <Link
      to={`/blog/${post.slug}`}
      className="group grid grid-cols-[minmax(0,1fr)_5.5rem] gap-x-4 gap-y-2 py-7 md:grid-cols-[11rem_minmax(0,1fr)_auto] md:gap-x-10"
    >
      <time dateTime={post.date} className="readout col-span-2 pt-1.5 text-muted-foreground md:col-span-1">{fmt(post.date)}</time>
      <div className="max-w-[44rem]">
        <h3 className="text-xl font-bold text-foreground transition-colors group-hover:text-primary md:text-2xl">{post.title}</h3>
        <p className="mt-2 line-clamp-2 leading-relaxed text-muted-foreground">{post.excerpt}</p>
        <p className="readout mt-3 text-muted-foreground">
          {post.readTime}
          <span className="px-2" aria-hidden="true">·</span>
          {post.tags.slice(0, 3).join(" · ")}
        </p>
      </div>
      {showImage &&
        (post.image ? (
          <img
            src={post.image}
            alt=""
            loading="lazy"
            className="aspect-square w-full self-start rounded-[2px] border border-border object-cover md:aspect-[4/3] md:w-44"
          />
        ) : (
          <TraceTile />
        ))}
    </Link>
  </li>
);
