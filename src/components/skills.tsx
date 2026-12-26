import { TECH_ICONS } from "@/components/tech";

export function Skills({ skills }: { skills: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {skills.map((name) => {
        const Icon = TECH_ICONS[name];
        return (
          <li
            key={name}
            className="flex items-center gap-2 rounded-lg border px-2.5 py-1 text-sm font-medium text-foreground/80"
          >
            <Icon
              aria-hidden="true"
              className="size-3.5 shrink-0 text-muted-foreground"
            />
            {name}
          </li>
        );
      })}
    </ul>
  );
}
