import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { EVENTS, NOW_X, eventKey } from "@/data/timeline";

// Deterministic signal: low sensor noise plus a damped ring-down after each
// event, the shape an accelerometer trace takes after an impact.
const BASE = 104;
const RING = 90;
const signal = (px) => {
  let y = BASE + Math.sin(px * 0.21) * 1.4 + Math.sin(px * 0.057 + 1.3) * 2.2;
  for (const e of EVENTS) {
    const t = px - e.x;
    if (t >= 0 && t < RING) y -= e.amp * Math.exp(-t / 16) * Math.sin(t / 3.1);
  }
  return y;
};
const pathBetween = (from, to) => {
  const pts = [];
  for (let px = from; px <= to; px += 2) pts.push(`${px.toFixed(1)},${signal(px).toFixed(1)}`);
  return `M${pts.join(" L")}`;
};
const TRACE = pathBetween(0, NOW_X);
const SPIKE = Object.fromEntries(EVENTS.map((e) => [eventKey(e), pathBetween(e.x, Math.min(e.x + RING, NOW_X))]));
const MAJOR = EVENTS.filter((e) => !e.minor);

// The GTA role and its promotions, as lane segments from each step to the next.
const GTA = EVENTS.find((e) => e.id === "uoa" && !e.minor);
const STEPS = EVENTS.filter((e) => e.id === "uoa").map((e, i, all) => {
  const step = e.minor ? e.short : "I";
  const year = e.minor ? e.date : e.date.slice(0, 4);
  const last = i === all.length - 1;
  const ongoing = last && !GTA.ended;
  // Step I is the hire itself: its label is the "STEP I" on the hire marker,
  // joined to the lane by a solid line. Later steps name themselves in full.
  const ended = last && GTA.ended ? ` · ended ${GTA.ended}` : "";
  const text = i === 0 ? step : `${i === 1 ? "Teaching assistant · " : ""}Step ${step} · ${year}${ongoing ? " → now" : ended}`;
  const when = i === 0 ? `hired ${e.date.slice(0, 4)}` : ongoing ? `${year} to now` : last && GTA.ended ? `${year}, ended ${GTA.ended}` : year;
  return {
    key: eventKey(e),
    from: e.x,
    to: last ? (GTA.end ?? NOW_X) : all[i + 1].x,
    // Ink marks the step that's still running; a finished role is all muted.
    current: ongoing,
    closed: last && Boolean(GTA.ended),
    text,
    hire: i === 0,
    title: `Graduate Teaching Assistant, Step ${step} (${when})`,
  };
});

// Chart-recorder timing: the pen moves at constant speed, so each label can
// appear exactly when the pen reaches its event.
const PLOT_S = 2.4;
const START_S = 0.2;
const at = (x) => `${(START_S + (x / 1000) * PLOT_S).toFixed(2)}s`;
const timing = { "--plot": `${PLOT_S}s`, "--plot-delay": `${START_S}s` };

const Logo = ({ e }) => (
  <img src={e.logo} alt={e.org} width="24" height="24" className="h-6 w-6 shrink-0 rounded-[3px] object-contain" />
);

const Svg = ({ className, children }) => (
  <svg viewBox="0 0 1000 208" preserveAspectRatio="none" className={className} aria-hidden="true">
    {children}
  </svg>
);

export const EventTrace = () => {
  const [active, setActive] = useState(null);
  const [paused, setPaused] = useState(false);
  const nowLeft = `${NOW_X / 10}%`;

  return (
    <>
      {/* Desktop: the full recorder, labels are the real links. */}
      {/* overflow-x-clip: the pen ends its sweep translated past the track; never let it widen the page. */}
      <div className="relative hidden h-[19rem] overflow-x-clip lg:block" style={timing} data-paused={paused || undefined}>
        <Svg className="absolute inset-x-0 top-[3.25rem] h-[13rem] w-full overflow-visible">
          {/* Paper still to come: feeds slowly towards the pen while recording. */}
          <line x1={NOW_X} x2="1000" y1={BASE} y2={BASE} className="paper-feed stroke-border" strokeDasharray="2 6" vectorEffect="non-scaling-stroke" />
          <line x1="0" x2={NOW_X} y1={BASE} y2={BASE} className="stroke-border" strokeDasharray="2 6" vectorEffect="non-scaling-stroke" />
          <g className="trace-line">
            <path d={TRACE} fill="none" className="stroke-foreground" strokeWidth="1.75" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </g>
          {EVENTS.map((e) => (
            <path
              key={eventKey(e)}
              d={SPIKE[eventKey(e)]}
              fill="none"
              className="spike-flash stroke-primary"
              style={{ animationDelay: at(e.x) }}
              strokeWidth="2.25"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {active && (
            <path key={active} d={SPIKE[active]} fill="none" className="spike-hover stroke-primary" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
          )}
        </Svg>

        {/* The pen: sweeps at constant speed, then hands over to the live dot. */}
        <div className="trace-pen pointer-events-none absolute inset-x-0 top-[3.25rem] h-[13rem]" aria-hidden="true">
          <span className="absolute inset-y-0 left-0 w-px bg-foreground/50" />
        </div>

        {/* Live end: keeps recording until paused. */}
        <span className="trace-mark absolute block h-0 w-0" style={{ left: nowLeft, top: "9.75rem", animationDelay: at(NOW_X) }} aria-hidden="true">
          <span className="live-ping absolute -left-1.5 -top-1.5 h-3 w-3 rounded-full bg-live" style={{ animationDelay: at(NOW_X) }} />
          <span className="live-bob absolute -left-1.5 -top-1.5 block h-3 w-3 rounded-full bg-live ring-4 ring-background" style={{ animationDelay: at(NOW_X) }} />
        </span>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          className="trace-control readout absolute right-0 top-0 z-20 inline-flex min-h-11 items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
        >
          <span className={cn("h-2 w-2 rounded-full", paused ? "bg-border" : "rec-blink bg-live")} aria-hidden="true" />
          {paused ? "Paused" : "Recording"}
          {paused ? <Play size={12} aria-hidden="true" /> : <Pause size={12} aria-hidden="true" />}
          <span className="sr-only">{paused ? "Resume the trace animation" : "Pause the trace animation"}</span>
        </button>

        {/* Annotation lane under the trace: the GTA role from Step I to now, one
            segment per step. Dashed risers tie each step to its blip on the trace. */}
        <ol className="trace-lane absolute inset-x-0 top-[12rem] z-10 h-6" aria-label="Graduate Teaching Assistant steps, University of Auckland">
          {STEPS.map((st) => (
            <li key={st.key} className="absolute inset-y-0" style={{ left: `${st.from / 10}%`, width: `${(st.to - st.from) / 10}%` }}>
              <a
                href="#uoa"
                onMouseEnter={() => setActive(st.key)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(st.key)}
                onBlur={() => setActive(null)}
                title={st.title}
                className={cn(
                  "group flex h-full items-start border-b border-l pl-1.5 transition-colors hover:border-primary",
                  st.current ? "border-foreground" : "border-border",
                  st.closed && "border-r", // end cap: the role finished here
                )}
              >
                {/* Riser to the trace: solid from the hire marker, dashed from each promotion blip. */}
                <span
                  className={cn(
                    "absolute -left-px -top-[2.25rem] h-[2.25rem] border-l",
                    st.hire ? "border-border group-hover:border-primary" : "border-dashed border-foreground/35",
                  )}
                  aria-hidden="true"
                />
                <span
                  className={cn(
                    "annotation overflow-hidden whitespace-nowrap bg-background pr-1.5 pt-1 group-hover:text-primary",
                    st.current ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {st.text}
                </span>
                <span className="sr-only">{st.title}</span>
              </a>
            </li>
          ))}
        </ol>

        <ol className="absolute inset-0" aria-label="Career events">
          {MAJOR.map((e) => (
            <li
              key={eventKey(e)}
              className={cn("absolute w-max -translate-x-px", e.side === "up" ? "mark-up top-0" : "mark-down bottom-0")}
              style={{ left: `${e.x / 10}%`, animationDelay: at(e.x) }}
            >
              <a
                href={`#${e.id}`}
                onMouseEnter={() => setActive(eventKey(e))}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(eventKey(e))}
                onBlur={() => setActive(null)}
                className={cn(
                  "group flex gap-2 border-l pl-2 transition-colors",
                  e.side === "up" ? "h-[9.75rem] items-start" : "h-[9.25rem] items-end",
                  e.live ? "border-live" : "border-border hover:border-primary focus-visible:border-primary",
                )}
              >
                <span className="flex flex-col gap-1">
                  <span className="flex items-center gap-2">
                    <Logo e={e} />
                    <span className={cn("readout", e.live ? "text-foreground" : "text-muted-foreground")}>
                      {e.date}
                      {e.note && <span className="ml-1.5">· {e.note}</span>}
                      {e.live && <span className="ml-1.5 text-live">● now</span>}
                    </span>
                  </span>
                  <span className="max-w-[15rem] text-sm font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">{e.label}</span>
                </span>
              </a>
            </li>
          ))}
        </ol>
      </div>

      {/* Phones: a compact trace draws in once, then the events as a log you can tap. */}
      <div className="lg:hidden" style={timing}>
        <div className="relative h-20">
          <Svg className="absolute inset-0 h-full w-full overflow-visible">
            <line x1="0" x2="1000" y1={BASE} y2={BASE} className="stroke-border" strokeDasharray="2 6" vectorEffect="non-scaling-stroke" />
            <g className="trace-line">
              <path d={TRACE} fill="none" className="stroke-foreground" strokeWidth="1.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            </g>
          </Svg>
          <span className="trace-mark absolute -ml-1.5 -mt-1.5 h-3 w-3 rounded-full bg-live" style={{ left: nowLeft, top: "50%", animationDelay: at(NOW_X) }} aria-hidden="true" />
        </div>
        <ol className="mt-4 divide-y divide-border border-y border-border" aria-label="Career events">
          {[...EVENTS].reverse().map((e) => (
            <li key={eventKey(e)}>
              <a href={`#${e.id}`} className="flex min-h-12 items-center gap-4 py-2.5">
                <span className={cn("readout w-16 shrink-0", e.live ? "text-foreground" : "text-muted-foreground")}>{e.date}</span>
                <Logo e={e} />
                <span className="font-semibold">{e.label}</span>
                {e.live && <span className="ml-auto h-2.5 w-2.5 rounded-full bg-live" aria-label="current" />}
              </a>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
};
