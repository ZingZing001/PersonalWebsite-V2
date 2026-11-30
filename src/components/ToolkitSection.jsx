import resume from "@/data/resume.json";

// Straight from the CV, so the site and the PDF never disagree. No percentages:
// a bar that says "React 50%" tells a reader nothing true.
const groups = resume.sections.skills.items.filter((s) => !s.hidden);

export const ToolkitSection = () => (
  <section id="toolkit" aria-labelledby="toolkit-title" className="border-t border-border py-20 md:py-28">
    <div className="wrap">
      <h2 id="toolkit-title" className="text-4xl font-extrabold md:text-5xl">Toolkit</h2>
      <p className="mt-5 max-w-[38rem] text-lg leading-relaxed text-muted-foreground">
        What I reach for, grouped the way it appears on my CV.
      </p>
      <dl className="mt-12 border-t border-foreground">
        {groups.map((g, i) => (
          <div key={g.id} className="grid gap-x-10 gap-y-2 border-b border-border py-6 md:grid-cols-[11rem_1fr]">
            <dt className="flex flex-col gap-1">
              <span className="readout text-muted-foreground">CH{i + 1}</span>
              <span className="font-bold text-foreground">{g.name}</span>
            </dt>
            <dd className="max-w-[52rem] leading-relaxed text-foreground">
              {g.keywords.map((k, j) => (
                <span key={k}>
                  {k}
                  {j < g.keywords.length - 1 && <span className="px-2 text-muted-foreground" aria-hidden="true">·</span>}
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  </section>
);
