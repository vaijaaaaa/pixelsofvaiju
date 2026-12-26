import { HeatmapTooltip } from "@/components/heatmap-tooltip";

const CELL = 12.5; // a 10px square and its gap
const TOP = 20; // room for the month names
const DAY_MS = 86_400_000;
const LEVELS = [0, 1, 2, 3, 4];

interface Activity {
  total: { lastYear: number };
  contributions: { date: string; count: number; level: number }[];
}

/** Fetched on the server and reused for an hour, so visitors never wait for it. */
async function getActivity(username: string): Promise<Activity | null> {
  try {
    const response = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${username}?y=last`,
      { next: { revalidate: 3600 }, signal: AbortSignal.timeout(10_000) },
    );
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

export async function GithubHeatmap({ username }: { username: string }) {
  const activity = await getActivity(username);
  if (!activity?.contributions.length) {
    return (
      <p className="text-sm text-muted-foreground">
        GitHub activity could not be loaded. See the GitHub profile instead.
      </p>
    );
  }

  const days = activity.contributions;
  const start = Date.parse(days[0].date);
  const offset = new Date(start).getUTCDay();
  const weeks = Math.ceil((offset + days.length) / 7);
  const width = weeks * CELL - 2.5;
  const total = `${activity.total.lastYear} contributions in the last year`;

  // One path per shade instead of a node per day.
  const paths = LEVELS.map((level) =>
    days
      .map((day, i) => {
        if (day.level !== level) return "";
        const cell = offset + i;
        const x = Math.floor(cell / 7) * CELL + 2;
        return `M${x} ${TOP + (cell % 7) * CELL + 2}h6v6h-6z`;
      })
      .join(""),
  );

  return (
    <div className="min-h-[148px] w-max max-w-full text-xs leading-[18px]">
      <HeatmapTooltip
        start={start}
        offset={offset}
        counts={days.map((day) => day.count)}
        cell={CELL}
        top={TOP}
      >
        <svg
          role="img"
          aria-label={total}
          width={width}
          height={TOP + 7 * CELL - 2.5}
          className="block shrink-0 overflow-visible"
        >
          <g fill="currentColor" dominantBaseline="hanging">
            {monthLabels(start, offset, weeks).map(({ week, name }) => (
              <text key={week} x={week * CELL}>
                {name}
              </text>
            ))}
          </g>
          {/* The thick round-cornered stroke gives each square its 2px radius. */}
          <g strokeWidth="4" strokeLinejoin="round">
            {paths.map((d, level) => (
              <path key={level} d={d} className={`level-${level}`} />
            ))}
          </g>
        </svg>
      </HeatmapTooltip>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <p>{total}</p>
        <p aria-hidden="true" className="flex items-center gap-[3px]">
          <span className="mr-1">Less</span>
          {LEVELS.map((level) => (
            <span
              key={level}
              className={`level-${level} size-2.5 rounded-[2px]`}
            />
          ))}
          <span className="ml-1">More</span>
        </p>
      </div>
    </div>
  );
}

/** Names each month at its first full week, skipping any too close to fit. */
function monthLabels(start: number, offset: number, weeks: number) {
  const labels: { week: number; name: string }[] = [];
  for (let week = 0; week < weeks; week++) {
    const name = new Date(
      start + Math.max(0, week * 7 - offset) * DAY_MS,
    ).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
    if (labels[labels.length - 1]?.name !== name) labels.push({ week, name });
  }
  return labels.filter(
    ({ week }, i) => (labels[i + 1]?.week ?? weeks) - week >= 3,
  );
}
