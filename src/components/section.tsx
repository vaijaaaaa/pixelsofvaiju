import { cn } from "@/lib/utils";

/** A dashed band with a heading, then the content band below it. */
export function Section({
  id,
  title,
  note,
  className,
  children,
}: {
  id: string;
  title: string;
  note?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id}>
      <div className="rule flex h-12 items-center justify-between px-3">
        <h2 id={id} className="text-lg font-bold">
          {title}
        </h2>
        {note && <p className="text-sm text-muted-foreground">{note}</p>}
      </div>
      <div className={cn("rule", className)}>{children}</div>
    </section>
  );
}
