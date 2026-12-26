import { ChevronDown } from "lucide-react";
import Image from "next/image";

export interface EntryProps {
  title: string;
  subtitle: string;
  location: string;
  period: string;
  logoUrl?: string;
  href?: string;
  current?: boolean;
  details?: string[];
  source?: string;
  defaultOpen?: boolean;
}

/** One dated row. Expands when it has details; works without JavaScript. */
export function Entry(props: EntryProps) {
  const { details, source, defaultOpen, logoUrl } = props;

  if (!details) {
    return (
      <div className="flex items-start gap-3 px-4 py-4 sm:gap-4 sm:px-6">
        <Summary {...props} />
      </div>
    );
  }

  return (
    <details className="entry group" open={defaultOpen}>
      <summary className="flex cursor-pointer items-start gap-3 px-4 py-4 transition-colors hover:bg-card sm:gap-4 sm:px-6">
        <Summary {...props} />
        <ChevronDown
          aria-hidden="true"
          className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
        />
      </summary>
      <div
        className={
          logoUrl
            ? "space-y-2 px-4 pb-5 pl-[4.25rem] sm:px-6 sm:pl-20"
            : "space-y-2 px-4 pb-5 sm:px-6"
        }
      >
        {details.map((line) => (
          <p
            key={line}
            className="max-w-[65ch] text-pretty text-sm leading-relaxed text-muted-foreground"
          >
            {line}
          </p>
        ))}
        {source && (
          <a
            href={source}
            target="_blank"
            rel="noopener noreferrer"
            className="link inline-block text-sm"
          >
            Source
          </a>
        )}
      </div>
    </details>
  );
}

function Summary({
  title,
  subtitle,
  location,
  period,
  logoUrl,
  href,
  current,
}: EntryProps) {
  return (
    <>
      {logoUrl && (
        <Image
          src={logoUrl}
          alt=""
          width={40}
          height={40}
          className="size-10 shrink-0 rounded-md border bg-white object-contain"
        />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-x-4 sm:flex-row sm:justify-between">
        <div className="min-w-0">
          <h3 className="flex flex-wrap items-center gap-x-2 font-semibold">
            {href ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="underline-offset-4 hover:underline"
              >
                {title}
              </a>
            ) : (
              title
            )}
            {current && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-accent-foreground">
                <span className="size-1.5 bg-current" />
                Current
              </span>
            )}
          </h3>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>
        <p className="shrink-0 text-sm tabular-nums text-muted-foreground sm:text-right">
          {period}
          <span className="sm:hidden">, </span>
          <span className="sm:block">{location}</span>
        </p>
      </div>
    </>
  );
}
