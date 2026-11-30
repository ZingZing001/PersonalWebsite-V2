import { Link } from "react-router-dom";
import { ArrowDownToLine, MessageSquareText } from "lucide-react";
import { EventTrace } from "./EventTrace";

export const HeroSection = () => {
  const cvHref = `${import.meta.env.BASE_URL}Runjia_Zhang_Resume.pdf`;

  const actions = (
    <div className="flex flex-col gap-3 sm:flex-row">
      <a href={cvHref} download="Runjia_Zhang_Resume.pdf" className="key key-primary">
        <ArrowDownToLine size={17} aria-hidden="true" />
        Download CV
      </a>
      <Link to="/ask-me" className="key key-ghost">
        <MessageSquareText size={17} aria-hidden="true" />
        Ask Virtual Johnson
      </Link>
    </div>
  );

  return (
    <section id="hero" aria-labelledby="hero-title" className="flex min-h-[100svh] flex-col justify-center pt-24 pb-14">
      <div className="wrap">
        <div className="hero-enter max-w-[52rem]">
          <h1 id="hero-title" className="text-[clamp(3rem,8.5vw,6rem)] font-extrabold leading-[0.95] tracking-[-0.035em] text-foreground">
            Johnson Zhang
          </h1>
          <p className="mt-5 text-lg leading-snug md:text-xl">
            <span className="font-semibold text-foreground">Graduate Software Engineer at EROAD.</span>{" "}
            <span className="text-muted-foreground">Final-year Software Engineering, University of Auckland.</span>
          </p>
          <p className="mt-3 max-w-[40rem] text-lg leading-relaxed text-muted-foreground">
            I learn how a system is built before I change it, then use AI tooling to move faster, and I stay close to the
            people the software is for.
          </p>
        </div>

        {/* One set of actions: above the event list on phones, at the trace's live end on desktop. */}
        <div className="flex flex-col">
        <div className="order-1 mt-8 lg:order-2 lg:mt-6 lg:flex lg:justify-end">{actions}</div>

        <div className="relative order-2 mt-10 lg:order-1 lg:mt-14">
          <EventTrace />
        </div>
        </div>
      </div>
    </section>
  );
};
