"use client";

import dynamic from "next/dynamic";
import "react-activity-calendar/tooltips.css";

const GitHubCalendar = dynamic(
  () => import("react-github-calendar").then((mod) => mod.GitHubCalendar),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-64 bg-gradient-to-br from-muted/30 to-muted/10 rounded-lg animate-pulse" />
    ),
  }
);

export function GithubHeatmap() {
  const formatTooltip = (count: number, date: string) => {
    const label = count === 1 ? "contribution" : "contributions";
    const prettyDate = new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
    return `${count} ${label} on ${prettyDate}`;
  };

  return (
    <div className="w-full space-y-4">
      <div>
        <h2 className="text-xl font-bold">Consistency</h2>
        <p className="text-sm text-muted-foreground mt-1">
          My GitHub contribution activity throughout the year
        </p>
      </div>

      <div className="w-full overflow-x-hidden rounded-lg border border-border/50 bg-card/50 p-4 backdrop-blur-sm">
        <div className="w-full">
          <GitHubCalendar
            username="vaijaaaaa"
            blockSize={10}
            blockMargin={2}
            fontSize={12}
            colorScheme="light"
            year="last"
            showTotalCount
            showColorLegend
            showWeekdayLabels={false}
            showMonthLabels
            tooltips={{
              activity: {
                text: (activity) => formatTooltip(activity.count, activity.date),
              },
            }}
            theme={{
              light: [
                "#ebedf0",
                "#9be9a8",
                "#40c463",
                "#30a14e",
                "#216e39",
              ],
              dark: [
                "#161b22",
                "#0e4429",
                "#006d32",
                "#26a641",
                "#39d353",
              ],
            }}
          />
        </div>
      </div>

      <style jsx>{`
        :global(.react-github-calendar) {
          --color-calendar-graph-day-bg: transparent;
          --color-calendar-graph-day-border: var(--border);
          --color-calendar-graph-day-L4-bg: hsl(var(--primary));
          --color-calendar-graph-day-L3-bg: hsl(var(--primary) / 0.7);
          --color-calendar-graph-day-L2-bg: hsl(var(--primary) / 0.5);
          --color-calendar-graph-day-L1-bg: hsl(var(--primary) / 0.3);
          --color-calendar-graph-day-L0-bg: transparent;
        }

        :global(.react-github-calendar text) {
          font-family: inherit;
          color: hsl(var(--foreground));
        }

        :global(.react-activity-calendar svg) {
          max-width: 100%;
          height: auto;
        }
      `}</style>
    </div>
  );
}
