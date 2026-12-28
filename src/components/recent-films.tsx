import { Heart, Repeat2 } from "lucide-react";
import Image from "next/image";

interface Film {
  title: string;
  year: string;
  url: string;
  poster?: string;
  watched: string;
  rating: number;
  liked: boolean;
  rewatch: boolean;
}

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
};

function decode(text: string) {
  return text.replace(
    /&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi,
    (all, dec, hex, name) =>
      dec || hex
        ? String.fromCodePoint(dec ? Number(dec) : parseInt(hex, 16))
        : (ENTITIES[name] ?? all),
  );
}

/** Reads the public diary feed on the server and reuses it for an hour. */
async function getFilms(username: string): Promise<Film[] | null> {
  try {
    const response = await fetch(`https://letterboxd.com/${username}/rss/`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) return null;
    const feed = await response.text();

    return (feed.match(/<item>[\s\S]*?<\/item>/g) ?? []).flatMap((item) => {
      const read = (tag: string) =>
        decode(item.match(`<${tag}>([^<]*)</${tag}>`)?.[1] ?? "");
      const title = read("letterboxd:filmTitle");
      const watched = read("letterboxd:watchedDate");
      // The feed also carries lists and undated reviews.
      if (!title || !watched) return [];
      return {
        title,
        watched,
        year: read("letterboxd:filmYear"),
        url: read("link"),
        poster: item.match(/<img src="(https:\/\/a\.ltrbxd\.com\/[^"]+)"/)?.[1],
        rating: Number(read("letterboxd:memberRating")),
        liked: read("letterboxd:memberLike") === "Yes",
        rewatch: read("letterboxd:rewatch") === "Yes",
      };
    });
  } catch {
    return null;
  }
}

export async function RecentFilms({
  username,
  bio,
}: {
  username: string;
  bio: string;
}) {
  const films = await getFilms(username);

  return (
    <>
      <p className="text-pretty px-3 text-sm text-muted-foreground">{bio}</p>
      {films?.length ? (
        <ul className="films relative mt-3 flex gap-3 overflow-x-auto px-3 pb-2">
          {films.slice(0, 10).map((film) => (
            <li key={film.url} className="w-[116px] shrink-0">
              <FilmCard film={film} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 px-3 text-sm text-muted-foreground">
          {films
            ? "No films logged yet."
            : "Films could not be loaded. See the Letterboxd profile instead."}
        </p>
      )}
    </>
  );
}

function FilmCard({ film }: { film: Film }) {
  const { title, year, url, poster, watched, rating, liked, rewatch } = film;
  const date = new Date(watched).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="group block rounded-lg"
    >
      <span className="block aspect-[2/3] overflow-hidden rounded-lg border bg-card">
        {poster && (
          <Image
            src={poster}
            alt=""
            width={116}
            height={174}
            className="h-full w-full object-cover transition-opacity group-hover:opacity-80"
          />
        )}
      </span>
      <span
        title={`${title} (${year})`}
        className="mt-1.5 block truncate text-sm font-medium"
      >
        {title}
      </span>
      <span className="flex h-5 items-center gap-1 text-xs text-muted-foreground">
        <time dateTime={watched}>{date}</time>
        {rewatch && (
          <>
            <Repeat2 aria-hidden="true" className="size-3" />
            <span className="sr-only">Rewatched</span>
          </>
        )}
        {liked && (
          <>
            <Heart aria-hidden="true" className="size-3 fill-current" />
            <span className="sr-only">Liked</span>
          </>
        )}
      </span>
      {rating > 0 && (
        <span className="block text-xs text-foreground/80">
          <span aria-hidden="true">
            {"★".repeat(Math.floor(rating))}
            {rating % 1 ? "½" : ""}
          </span>
          <span className="sr-only">Rated {rating} out of 5</span>
        </span>
      )}
    </a>
  );
}
