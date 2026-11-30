import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PostRow } from "@/components/PostRow";
import { getSortedPosts } from "@/data/blogPosts";

const PER_PAGE = 8;

export const Blog = () => {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const posts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return getSortedPosts().filter(
      (p) => !q || [p.title, p.excerpt, ...p.tags].some((t) => t.toLowerCase().includes(q)),
    );
  }, [query]);

  const pages = Math.max(1, Math.ceil(posts.length / PER_PAGE));
  const shown = posts.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const go = (n) => {
    setPage(n);
    document.getElementById("posts")?.scrollIntoView();
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main" className="flex-1 pt-32 pb-24">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <div>
              <h1 className="text-5xl font-extrabold tracking-[-0.03em] md:text-6xl">Writing</h1>
              <p className="mt-5 max-w-[36rem] text-lg leading-relaxed text-muted-foreground">
                Notes from work at EROAD, hackathons and side projects: what I built, what broke, and what I'd do again.
              </p>
            </div>
            <div className="w-full sm:w-80">
              <label htmlFor="post-search" className="block text-sm font-semibold">Search posts</label>
              <div className="relative mt-2">
                <Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <input
                  id="post-search"
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Title, topic or tag"
                  className="field pl-10"
                />
              </div>
            </div>
          </div>

          <p className="readout mt-12 text-muted-foreground" aria-live="polite">
            {posts.length} {posts.length === 1 ? "post" : "posts"}
            {query && ` matching “${query}”`}
          </p>

          {posts.length > 0 ? (
            <ol id="posts" className="mt-3 border-t border-foreground">
              {shown.map((post) => (
                <PostRow key={post.slug} post={post} />
              ))}
            </ol>
          ) : (
            <div className="mt-3 border-t border-foreground py-16">
              <h2 className="text-2xl font-bold">No posts match “{query}”.</h2>
              <p className="mt-2 text-muted-foreground">Try a broader word, like “EROAD”, “AI” or “Java”.</p>
              <button type="button" onClick={() => setQuery("")} className="key key-ghost mt-6">
                Clear search
              </button>
            </div>
          )}

          {pages > 1 && (
            <nav className="mt-10 flex items-center justify-between" aria-label="Pagination">
              <button type="button" onClick={() => go(page - 1)} disabled={page === 1} className="key key-ghost">
                <ChevronLeft size={16} aria-hidden="true" />
                Newer
              </button>
              <span className="readout text-muted-foreground">
                Page {page} of {pages}
              </span>
              <button type="button" onClick={() => go(page + 1)} disabled={page === pages} className="key key-ghost">
                Older
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </nav>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};
