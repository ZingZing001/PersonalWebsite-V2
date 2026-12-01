import { Instagram } from "lucide-react";
import pfp from "@/assets/Profile_Pic.jpg";
import { cn } from "@/lib/utils";

// Public-safe facts only, mirrored from the CV (src/data/resume.json).
// Ids match the hero trace's event links.
const MARK = (name) => `${import.meta.env.BASE_URL}logos/${name}.png`;

const LOG = [
  {
    id: "eroad-crash",
    logo: MARK("eroad"),
    when: "2026-09 → now",
    role: "Graduate Software Engineer",
    org: "EROAD · crash detection",
    live: true,
    body: "I designed and delivered, end to end, the API endpoint that receives in-vehicle device telemetry for EROAD's crash-detection project, from the protobuf data contract agreed with the firmware team to production.",
    facts: [
      "A Java endpoint accepting protobuf and JSON, with the PostgreSQL migrations and storage layer",
      "Rolled out through development, testing and pre-production to all Asia-Pacific customers, behind a per-customer feature toggle, with load-balancer routing configured as infrastructure-as-code",
      "API test coverage at 99.9% of lines, plus automated API tests for QA; compressed request bodies, higher-precision GPS coordinates and tightened input validation",
      "Spike tests and six EC2 and RDS instance families benchmarked for performance and cost, then compute-optimised servers with CPU-based autoscaling, ARM (Graviton) database instances and an upgrade to PostgreSQL 14.22",
    ],
  },
  {
    id: "eroad-tax",
    logo: MARK("eroad"),
    when: "2026-02 → 2026-09",
    role: "Graduate Software Engineer",
    org: "EROAD · Tax",
    body: "Built a weekly reconciliation export for road-tax (RUC) direct debits: I traced the existing reporting flow end to end, then wrote safe, re-runnable migration and validation scripts for each environment and aligned direct-debit dates with the government processing schedule.",
  },
  {
    id: "eroad-intern",
    logo: MARK("eroad"),
    when: "2025-11 → 2026-02",
    role: "Software Engineering Intern (AI & Business)",
    org: "EROAD · Order-to-Cash",
    body: "Owned ~12 data-quality projects across Salesforce (CRM) and Dynamics 365 (ERP), from orders stuck in pending to unintended recurring credits, and built an AI order-monitoring agent that reads Snowflake through MCP, flags delayed dispatches and raises Microsoft Teams alerts and tickets.",
  },
  {
    id: "auss",
    logo: MARK("auss"),
    when: "2026-02 → now",
    role: "Product Owner & Project Manager",
    org: "Auckland University Strength Society",
    body: "Lead a five-person student team building the club's platform (React, Node.js, Prisma, PostgreSQL): I own the backlog, run the sprints and work through priorities with the club executive.",
  },
  {
    id: "uoa",
    logo: MARK("uoa"),
    when: "2024-12 → 2026-11",
    role: "Graduate Teaching Assistant",
    org: "University of Auckland · ENGGEN 299",
    body: "Promoted from Step I (2024) to Step II (2025) and Step III (2026). I ran hands-on workshop labs for second-year engineering students: laser cutters, 3D printers, soldering and machine-shop tools, with one-to-one feedback.",
  },
  {
    id: "iking",
    logo: MARK("iking"),
    when: "2024-11 → 2024-12",
    role: "Software Engineering Intern",
    org: "Iking Tech, Shaanxi",
    body: "Built a cross-platform watermark-removal tool for PDFs, images and Word files, and a vanilla-JavaScript e-commerce app, inside a strict Agile training programme.",
  },
  {
    id: "education",
    logo: MARK("uoa"),
    when: "2023 → 2026",
    role: "BE (Hons) Software Engineering",
    org: "University of Auckland · Honours GPA 7.7 / 9 (First Class range, provisional)",
  },
];

// Best lifts, as Johnson gave them (Nov 2026).
const LIFTS = [
  ["Squat", "197.5"],
  ["Bench", "175"],
  ["Deadlift", "245"],
  ["Total", "617.5"],
];

const Facts = ({ facts }) => (
  <ul className="space-y-2">
    {facts.map((f) => (
      <li key={f} className="grid grid-cols-[0.75rem_1fr] gap-2 leading-relaxed text-foreground">
        <span className="mt-[0.7rem] h-px w-2.5 bg-foreground" aria-hidden="true" />
        {f}
      </li>
    ))}
  </ul>
);

export const WorkSection = () => {
  const lifting = `${import.meta.env.BASE_URL}blog/Powerlifting.webp`;

  return (
    <section id="work" aria-labelledby="work-title" className="border-t border-border py-20 md:py-28">
      <div className="wrap">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 id="work-title" className="text-4xl font-extrabold md:text-5xl">Work log</h2>
            <p className="mt-5 max-w-[38rem] text-lg leading-relaxed text-muted-foreground">
              I like being close to the people who use what I build: agreeing contracts with the firmware team, chasing a
              data problem to its root, owning a student club's product backlog. Newest entries first.
            </p>
          </div>
          <img
            src={pfp}
            alt="Johnson presenting at an EROAD event"
            className="aspect-[4/3] w-full rounded-[2px] border border-border object-cover lg:col-span-4 lg:col-start-9"
            loading="lazy"
          />
        </div>

        <ol className="mt-14 border-t border-foreground">
          {LOG.map((e) => (
            <li key={e.id} id={e.id} className="grid gap-x-10 gap-y-3 border-b border-border py-8 md:grid-cols-[11rem_1fr]">
              <p className={cn("readout pt-1.5", e.live ? "text-foreground" : "text-muted-foreground")}>
                {e.live && <span className="mr-2 inline-block h-2 w-2 rounded-full bg-live align-[1px]" aria-hidden="true" />}
                {e.when}
              </p>
              <div className="max-w-[46rem]">
                <div className="flex items-start gap-3">
                  <img src={e.logo} alt="" width="36" height="36" loading="lazy" className="mt-0.5 h-9 w-9 shrink-0 rounded-[3px] object-contain" />
                  <h3 className="text-xl font-bold text-foreground md:text-2xl">{e.role}</h3>
                </div>
                <p className="mt-1 font-semibold text-primary">
                  {/* Overpass's middle dot hugs the next word, so space it explicitly. */}
                  {e.org.split(" · ").map((part, i) => (
                    <span key={part}>
                      {i > 0 && <span className="ml-1.5 mr-2.5 text-muted-foreground" aria-hidden="true">·</span>}
                      {part}
                    </span>
                  ))}
                </p>
                {e.body && <p className="mt-3 leading-relaxed text-muted-foreground">{e.body}</p>}
                {e.facts && (
                  <>
                    {/* Phones: details fold away so the log stays scannable. */}
                    <details className="group mt-4 md:hidden">
                      <summary className="readout inline-flex min-h-11 cursor-pointer list-none items-center gap-2 text-primary [&::-webkit-details-marker]:hidden">
                        <span className="transition-transform duration-200 group-open:rotate-90" aria-hidden="true">›</span>
                        Details · {e.facts.length}
                      </summary>
                      <Facts facts={e.facts} />
                    </details>
                    <div className="mt-4 hidden md:block">
                      <Facts facts={e.facts} />
                    </div>
                  </>
                )}
              </div>
            </li>
          ))}
        </ol>

        {/* The personal side, kept on purpose. */}
        <div id="off-the-clock" className="mt-20 grid items-center gap-10 md:grid-cols-12">
          <img
            src={lifting}
            alt="Johnson in competition gear having his wrist wraps checked before a lift"
            className="aspect-[4/5] w-full rounded-[2px] border border-border object-cover object-[50%_30%] md:col-span-5"
            loading="lazy"
          />
          <div className="md:col-span-6 md:col-start-7">
            <h3 className="text-3xl font-extrabold">Off the clock</h3>
            <p className="mt-3 max-w-[34rem] text-lg leading-relaxed text-muted-foreground">
              I compete in powerlifting at national level, and the goal is world class.
            </p>
            <dl className="mt-6 grid grid-cols-2 border-t border-foreground sm:grid-cols-4">
              {LIFTS.map(([lift, kg]) => (
                <div key={lift} className="border-b border-border py-4 pr-4">
                  <dt className="readout text-muted-foreground">{lift}</dt>
                  <dd className="mt-1 text-3xl font-extrabold tabular-nums tracking-[-0.02em]">
                    {kg}
                    <span className="ml-1 text-base font-semibold text-muted-foreground">kg</span>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 max-w-[34rem] leading-relaxed text-muted-foreground">
              Also a 2nd Dan black belt, Level 10 piano, and three years behind an espresso machine at Hulucat.
            </p>
            <a
              href="https://www.instagram.com/zingzing.d"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex min-h-11 items-center gap-2 font-semibold text-primary"
            >
              <Instagram size={18} aria-hidden="true" />
              <span className="link-draw">@zingzing.d</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
