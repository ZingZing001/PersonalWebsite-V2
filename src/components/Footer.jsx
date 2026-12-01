import { SOCIAL } from "@/data/social";

export const Footer = () => (
  <footer className="border-t border-border bg-background">
    <div className="wrap flex flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between">
      <p className="readout text-muted-foreground">
        © {new Date().getFullYear()} Johnson Zhang · Auckland, NZ · Built with React and Tailwind
        <span className="mt-1 block normal-case tracking-normal">Product names and logos are trademarks of their owners.</span>
      </p>
      <ul className="flex items-center gap-1">
        {SOCIAL.map(({ name, url, icon }) => {
          const Icon = icon;
          return (
          <li key={name}>
            <a href={url} target="_blank" rel="noopener noreferrer" aria-label={name} className="grid h-11 w-11 place-items-center text-muted-foreground hover:text-primary">
              <Icon size={17} aria-hidden="true" />
            </a>
          </li>
          );
        })}
      </ul>
    </div>
  </footer>
);
