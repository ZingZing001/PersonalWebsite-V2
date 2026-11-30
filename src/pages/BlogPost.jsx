import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowLeft, Check, Copy, Share2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark, oneLight } from "react-syntax-highlighter/dist/esm/styles/prism";
import toast from "react-hot-toast";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PostRow } from "@/components/PostRow";
import { getPostBySlug, getSortedPosts } from "@/data/blogPosts";

const useIsDark = () => {
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains("dark"));
  useEffect(() => {
    const obs = new MutationObserver(() => setIsDark(document.documentElement.classList.contains("dark")));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);
  return isDark;
};

const CodeBlock = ({ language, children }) => {
  const [copied, setCopied] = useState(false);
  const isDark = useIsDark();

  const copy = async () => {
    await navigator.clipboard.writeText(children);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="not-prose my-7 overflow-hidden rounded-[2px] border border-border">
      <div className="flex items-center justify-between border-b border-border bg-background px-4">
        <span className="readout text-muted-foreground">{language || "text"}</span>
        <button type="button" onClick={copy} className="grid h-10 w-10 place-items-center text-muted-foreground hover:text-foreground" aria-label="Copy code">
          {copied ? <Check size={15} /> : <Copy size={15} />}
        </button>
      </div>
      <SyntaxHighlighter
        language={language || "text"}
        style={isDark ? oneDark : oneLight}
        customStyle={{ margin: 0, borderRadius: 0, padding: "1.25rem 1.5rem", fontSize: "0.875rem", background: "transparent" }}
        codeTagProps={{ style: { fontFamily: "var(--font-mono)" } }}
        showLineNumbers={children.split("\n").length > 3}
      >
        {children}
      </SyntaxHighlighter>
    </div>
  );
};

const fmt = (d) => new Date(d).toLocaleDateString("en-NZ", { day: "numeric", month: "long", year: "numeric" });

export const BlogPost = () => {
  const { slug } = useParams();
  const post = getPostBySlug(slug);
  if (!post) return <Navigate to="/blog" replace />;

  const more = getSortedPosts().filter((p) => p.slug !== slug).slice(0, 3);

  const share = async () => {
    if (navigator.share) {
      await navigator.share({ title: post.title, text: post.excerpt, url: window.location.href }).catch(() => {});
    } else {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied");
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main" className="flex-1 pt-24 pb-24">
        <article className="wrap">
          <Link to="/blog" className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary">
            <ArrowLeft size={16} aria-hidden="true" />
            <span className="link-draw">All writing</span>
          </Link>

          <div className="sheet mx-auto mt-6 max-w-[52rem] px-5 py-10 sm:px-10 md:px-14 md:py-14">
            <header>
              <p className="readout text-muted-foreground">
                <time dateTime={post.date}>{fmt(post.date)}</time>
                <span className="px-2" aria-hidden="true">·</span>
                {post.readTime}
              </p>
              <h1 className="mt-4 text-4xl font-extrabold leading-[1.05] tracking-[-0.03em] text-foreground md:text-5xl">{post.title}</h1>
              <p className="mt-5 text-lg leading-relaxed text-muted-foreground">{post.excerpt}</p>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
                <ul className="flex flex-wrap gap-x-4 gap-y-1" aria-label="Tags">
                  {post.tags.map((t) => (
                    <li key={t} className="readout text-foreground">{t}</li>
                  ))}
                </ul>
                <button type="button" onClick={share} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary">
                  <Share2 size={15} aria-hidden="true" />
                  Share
                </button>
              </div>
            </header>

            {post.image && (
              <img src={post.image} alt="" className="mt-8 aspect-[16/9] w-full rounded-[2px] border border-border object-cover" />
            )}

            <div
              className="prose prose-lg mt-10 max-w-[68ch] text-foreground dark:prose-invert
                prose-headings:font-bold prose-headings:tracking-[-0.02em] prose-headings:text-foreground
                prose-h2:mt-12 prose-h2:text-2xl prose-h3:text-xl
                prose-p:leading-[1.75] prose-p:text-foreground/85 prose-li:text-foreground/85
                prose-strong:text-foreground prose-a:font-semibold prose-a:text-primary prose-a:underline-offset-4
                prose-li:marker:text-muted-foreground prose-hr:border-border
                prose-blockquote:rounded-[2px] prose-blockquote:border prose-blockquote:border-border prose-blockquote:bg-background prose-blockquote:px-6 prose-blockquote:py-1 prose-blockquote:font-normal prose-blockquote:not-italic prose-blockquote:text-foreground
                prose-code:rounded-[2px] prose-code:bg-background prose-code:px-1.5 prose-code:py-0.5 prose-code:font-mono prose-code:text-[0.875em] prose-code:font-normal prose-code:before:content-none prose-code:after:content-none
                prose-img:rounded-[2px] prose-img:border prose-img:border-border"
            >
              <ReactMarkdown
                components={{
                  code({ className, children }) {
                    const match = /language-(\w+)/.exec(className || "");
                    const text = String(children).replace(/\n$/, "");
                    if (match || text.includes("\n")) return <CodeBlock language={match?.[1]}>{text}</CodeBlock>;
                    return <code>{children}</code>;
                  },
                  pre: ({ children }) => <>{children}</>,
                  img: ({ src, alt }) => <img src={src} alt={alt || ""} loading="lazy" />,
                }}
              >
                {post.content}
              </ReactMarkdown>
            </div>
          </div>

          {more.length > 0 && (
            <section aria-labelledby="more-title" className="mx-auto mt-20 max-w-[76rem]">
              <h2 id="more-title" className="text-3xl font-extrabold">More writing</h2>
              <ol className="mt-8 border-t border-foreground">
                {more.map((p) => (
                  <PostRow key={p.slug} post={p} />
                ))}
              </ol>
            </section>
          )}
        </article>
      </main>
      <Footer />
    </div>
  );
};
