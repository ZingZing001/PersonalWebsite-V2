import { Link } from "react-router-dom";
import { ArrowUpRight, Github } from "lucide-react";

const BASE = import.meta.env.BASE_URL;

const PROJECTS = [
  {
    id: "myauss",
    title: "MyAUSS member platform",
    when: "2026 → now · Product Owner",
    summary:
      "Membership, events and check-in for the Auckland University Strength Society, live in production. Members sign up with email verification, pay by card through Stripe or upload proof of payment, and RSVP to capacity-limited activities. Execs check people in by scanning a personal QR pass, with the attendee list pre-loaded so the scanner still gives a verdict without signal.",
    stack: ["React 18 + TypeScript", "Vite", "Tailwind v4", "Express", "Prisma", "PostgreSQL", "Stripe", "Railway"],
    image: `${BASE}projects/myauss.webp`,
    demoUrl: "https://auss-backend-production.up.railway.app/",
    demoLabel: "Live site",
    repoUrl: "https://github.com/ProjectAuss2026/Myauss",
  },
  {
    id: "evolocity",
    title: "EVolocity telemetry dashboard",
    when: "2026 · capstone",
    summary:
      "Real-time energy monitoring for an electric race-vehicle competition. ESP32 boards sample at 100 Hz and stream at 10 Hz over MQTT to a Node.js backend that persists readings and pushes them live to a React dashboard, with power-breach alerts and per-device config push.",
    stack: ["ESP32 (ESP-IDF)", "MQTT (Aedes)", "Node.js", "Socket.io", "SQLite", "React + TypeScript"],
    diagram: ["ESP32 ×2", "MQTT broker", "Node.js ingest", "Live dashboard"],
  },
  {
    id: "virtual-johnson",
    title: "This site and Virtual Johnson",
    when: "2025 → now",
    summary:
      "A retrieval-augmented chatbot that answers questions about my work. Blog posts and CV are chunked and embedded offline; a Cloudflare Worker ranks chunks by cosine similarity and streams the reply over Server-Sent Events.",
    stack: ["React 19", "Vite", "Tailwind v4", "Cloudflare Workers", "Voyage AI", "OpenRouter"],
    image: `${BASE}projects/project1.png`,
    demoUrl: "/ask-me",
    demoLabel: "Ask it something",
    repoUrl: "https://github.com/ZingZing001/PersonalWebsite-V2",
  },
  {
    id: "thief",
    title: "Guess Who's the Thief",
    when: "2024",
    summary:
      "An investigation game: gather clues and interrogate suspects to solve an art theft. Deterministic game logic, with OpenAI-powered suspect dialogue and voice interaction.",
    stack: ["Java", "JavaFX", "Maven", "OpenAI API"],
    image: `${BASE}projects/project4.png`,
    demoUrl: "https://github.com/ZingZing001/GuessWhosTheThief/releases",
    demoLabel: "Releases",
    repoUrl: "https://github.com/ZingZing001/GuessWhosTheThief",
  },
  {
    id: "watermark",
    title: "Watermark removal tool",
    when: "2024 · Iking Tech",
    summary: "Cross-platform batch removal for PDFs, images and Word documents, with fast and deep modes. Built to replace a manual internal process.",
    stack: ["Python", "PyQt5", "PyMuPDF", "python-docx"],
    image: `${BASE}projects/project3.png`,
    demoUrl: "https://github.com/ZingZing001/WaterMarkRemovalTool/releases",
    demoLabel: "Releases",
    repoUrl: "https://github.com/ZingZing001/WaterMarkRemovalTool",
  },
  {
    id: "plateful",
    title: "Plateful",
    when: "2025 · team project",
    summary: "A web app for discovering and sharing restaurants by preference, built as a team on the MERN stack.",
    stack: ["React + Vite", "Express", "Node.js", "MongoDB"],
    image: `${BASE}projects/project2.png`,
    demoUrl: "https://uoa-dcml.github.io/se310-plateful/",
    demoLabel: "Live site",
    repoUrl: "https://github.com/UOA-DCML/se310-plateful",
  },
];

// A signal-chain plate for the one project with no screenshot.
const SignalChain = ({ nodes }) => (
  <div className="flex aspect-[16/10] w-full flex-col justify-center gap-5 rounded-[2px] border border-border bg-card p-6" aria-hidden="true">
    <svg viewBox="0 0 400 40" className="w-full" preserveAspectRatio="none">
      <path
        d="M0,20 L60,20 L66,6 L72,34 L78,12 L84,26 L90,20 L190,20 L196,10 L202,30 L208,20 L300,20 L306,4 L312,36 L318,14 L324,24 L330,20 L400,20"
        fill="none"
        className="stroke-foreground"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
    <ol className="grid grid-cols-4 gap-2">
      {nodes.map((n, i) => (
        <li key={n} className="flex flex-col gap-2 border-t border-foreground pt-2">
          <span className="readout text-muted-foreground">CH{i + 1}</span>
          <span className="text-sm font-semibold leading-tight">{n}</span>
        </li>
      ))}
    </ol>
  </div>
);

const ExternalOrRoute = ({ href, children, className }) =>
  href.startsWith("/") ? (
    <Link to={href} className={className}>{children}</Link>
  ) : (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>{children}</a>
  );

export const ProjectSection = () => (
  <section id="projects" aria-labelledby="projects-title" className="border-t border-border py-20 md:py-28">
    <div className="wrap">
      <h2 id="projects-title" className="text-4xl font-extrabold md:text-5xl">Projects</h2>
      <p className="mt-5 max-w-[38rem] text-lg leading-relaxed text-muted-foreground">
        Things I've built outside the day job, from firmware to the chatbot on this site.
      </p>

      <ol className="mt-14 space-y-16 md:space-y-20">
        {PROJECTS.map((p) => (
          <li key={p.id} id={p.id} className="grid items-start gap-8 md:grid-cols-12">
            <div className="md:col-span-6">
              {p.image ? (
                <a
                  href={p.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block overflow-hidden rounded-[2px] border border-border bg-card"
                  tabIndex={-1}
                  aria-hidden="true"
                >
                  <img
                    src={p.image}
                    alt=""
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover object-top transition-transform duration-300 ease-[var(--ease-out)] group-hover:scale-[1.025]"
                  />
                </a>
              ) : (
                <SignalChain nodes={p.diagram} />
              )}
            </div>
            <div className="md:col-span-6 md:pt-1">
              <p className="readout text-muted-foreground">{p.when}</p>
              <h3 className="mt-2 text-2xl font-bold text-foreground md:text-3xl">{p.title}</h3>
              <p className="mt-3 max-w-[34rem] leading-relaxed text-muted-foreground">{p.summary}</p>
              <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5" aria-label="Stack">
                {p.stack.map((s) => (
                  <li key={s} className="readout text-foreground">{s}</li>
                ))}
              </ul>
              {(p.demoUrl || p.repoUrl) && (
                <div className="mt-6 flex flex-wrap gap-3">
                  {p.demoUrl && (
                    <ExternalOrRoute href={p.demoUrl} className="key key-ghost">
                      {p.demoLabel}
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </ExternalOrRoute>
                  )}
                  {p.repoUrl && (
                    <a href={p.repoUrl} target="_blank" rel="noopener noreferrer" className="key key-ghost">
                      <Github size={16} aria-hidden="true" />
                      Source
                    </a>
                  )}
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>

      <a
        href="https://github.com/ZingZing001"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-16 inline-flex min-h-11 items-center gap-2 font-semibold text-primary"
      >
        <span className="link-draw">More on GitHub</span>
        <ArrowUpRight size={16} aria-hidden="true" />
      </a>
    </div>
  </section>
);
