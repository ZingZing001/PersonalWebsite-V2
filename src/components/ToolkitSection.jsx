import resume from "@/data/resume.json";
import { INK, WIDE, iconFor } from "@/data/skillIcons";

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
          <div key={g.id} className="grid gap-x-10 gap-y-3 border-b border-border py-6 md:grid-cols-[11rem_minmax(0,1fr)]">
            <dt className="flex flex-col gap-1">
              <span className="readout text-muted-foreground">CH{i + 1}</span>
              <span className="font-bold text-foreground">{g.name}</span>
            </dt>
            <dd className="min-w-0">
              <ul className="flex flex-wrap gap-2">
                {g.keywords.map((k) => {
                  const icon = iconFor(k);
                  return (
                    <li
                      key={k}
                      className="inline-flex min-h-9 max-w-full items-center gap-2 rounded-[2px] border border-border bg-card px-2.5 py-1.5 text-sm font-medium leading-snug text-foreground"
                    >
                      {icon && (
                        <img
                          src={`${import.meta.env.BASE_URL}icons/${icon}.svg`}
                          alt=""
                          width="18"
                          height="18"
                          loading="lazy"
                          className={`h-[18px] shrink-0 object-contain ${WIDE.has(icon) ? "w-9" : "w-[18px]"} ${INK.has(icon) ? "dark:invert" : ""}`}
                        />
                      )}
                      <span className="min-w-0">{k}</span>
                    </li>
                  );
                })}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  </section>
);
