import { cn } from "@/lib/utils";

/** A ruled band: full-width hairline on top, heading, then content. */
export function Section({
  id,
  title,
  action,
  className,
  children,
}: {
  id: string;
  title: string;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`}>
      <div className="rule flex min-h-14 items-center justify-between px-4 sm:px-6">
        <h2
          id={`${id}-title`}
          className="text-lg font-semibold tracking-tight"
        >
          {title}
        </h2>
        {action}
      </div>
      <div className={cn("rule", className)}>{children}</div>
    </section>
  );
}
