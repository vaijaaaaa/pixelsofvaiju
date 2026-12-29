import { ArrowUpRight, ChevronDown } from "lucide-react";
import Image from "next/image";

export interface EntryProps {
  title: string;
  current?: boolean;
  subtitle: string;
  location: string;
  period: string;
  logoUrl?: string;
  href?: string;
  details?: string[];
  source?: string;
  /** Show the details in full, with nothing to click. */
  expanded?: boolean;
}

/** One dated row. Details open on click, or always show when `expanded`. */
export function Entry(props: EntryProps) {
  const { details, source, expanded } = props;

  if (!details) {
    return (
      <div className="flex items-center gap-3 px-3 py-3.5 pr-10">
        <Summary {...props} />
      </div>
    );
  }

  const list = (
    <ul className="list-disc space-y-1.5 pb-4 pl-7 pr-4 pt-1 text-[15px] leading-6 text-foreground/85 marker:text-muted-foreground">
      {details.map((line) => (
        <li key={line}>
          {line}
        </li>
      ))}
      {source && (
        <li>
          <a
            href={source}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4 hover:text-foreground"
          >
            Source code
          </a>
        </li>
      )}
    </ul>
  );

  if (expanded) {
    return (
      <div>
        <div className="flex items-center gap-3 px-3 py-3.5">
          <Summary {...props} />
        </div>
        {list}
      </div>
    );
  }

  return (
    <details className="entry group">
      <summary className="relative m-1 flex cursor-pointer items-center gap-3 rounded-md px-2 py-2.5 pr-9 transition-colors hover:bg-card">
        <Summary {...props} />
        <ChevronDown
          aria-hidden="true"
          className="absolute right-2 top-3.5 size-4 text-muted-foreground transition-transform group-open:rotate-180"
        />
      </summary>
      {list}
    </details>
  );
}

function Summary({
  title,
  current,
  subtitle,
  location,
  period,
  logoUrl,
  href,
}: EntryProps) {
  return (
    <>
      {logoUrl && (
        <span className="shrink-0 self-start rounded-[10px] border p-0.5">
          <Image
            src={logoUrl}
            alt=""
            width={40}
            height={40}
            className="size-10 rounded-[7px] bg-white object-contain"
          />
        </span>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-x-4 sm:flex-row sm:justify-between">
        <div className="min-w-0">
          <h3 className="text-[17px] font-bold leading-6">
            {href ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="group/link underline-offset-4 hover:underline"
              >
                {title}
                <ArrowUpRight
                  aria-hidden="true"
                  className="ml-0.5 inline size-4 align-[-2px] text-muted-foreground transition-colors group-hover/link:text-foreground"
                />
              </a>
            ) : (
              title
            )}
            {current && " "}
            {current && (
              <span className="ml-1 inline-flex items-center gap-1.5 rounded-md border px-1.5 align-[2px] text-xs font-medium leading-[18px] text-muted-foreground">
                <span className="size-1.5 rounded-full bg-green-600 dark:bg-green-500" />
                Current
              </span>
            )}
          </h3>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>
        <div className="shrink-0 text-sm sm:text-right">
          <p className="font-medium tabular-nums leading-6">{period}</p>
          <p className="hidden text-muted-foreground sm:block">{location}</p>
        </div>
      </div>
    </>
  );
}
