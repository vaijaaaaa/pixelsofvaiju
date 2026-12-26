"use client";

import dynamic from "next/dynamic";
import "react-activity-calendar/tooltips.css";

const GitHubCalendar = dynamic(
  () => import("react-github-calendar").then((mod) => mod.GitHubCalendar),
  { ssr: false },
);

// The star ramp from globals.css; the variables switch with the theme.
const RAMP = [0, 1, 2, 3, 4].map((n) => `var(--star-${n})`);

function formatTooltip(count: number, date: string) {
  const label = count === 1 ? "contribution" : "contributions";
  const prettyDate = new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
  return `${count} ${label} on ${prettyDate}`;
}

export function GithubHeatmap({ username }: { username: string }) {
  return (
    <div className="heatmap min-h-[148px]">
      <GitHubCalendar
        username={username}
        blockSize={10}
        blockMargin={2.35}
        blockRadius={0}
        fontSize={12}
        errorMessage="GitHub activity could not be loaded. See the GitHub profile instead."
        tooltips={{
          activity: {
            text: (activity) => formatTooltip(activity.count, activity.date),
          },
        }}
        theme={{ light: RAMP, dark: RAMP }}
      />
    </div>
  );
}
