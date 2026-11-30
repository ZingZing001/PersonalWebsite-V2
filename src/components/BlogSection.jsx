import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { getLatestPosts } from "@/data/blogPosts";
import { PostRow } from "./PostRow";

export const BlogSection = () => (
  <section id="writing" aria-labelledby="writing-title" className="border-t border-border py-20 md:py-28">
    <div className="wrap">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h2 id="writing-title" className="text-4xl font-extrabold md:text-5xl">Writing</h2>
          <p className="mt-5 max-w-[38rem] text-lg leading-relaxed text-muted-foreground">
            Notes from work, hackathons and side projects.
          </p>
        </div>
        <Link to="/blog" className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary">
          <span className="link-draw">All posts</span>
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
      <ol className="mt-12 border-t border-foreground">
        {getLatestPosts(4).map((post) => (
          <PostRow key={post.slug} post={post} />
        ))}
      </ol>
    </div>
  </section>
);
