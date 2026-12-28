/** Spotify's own player for a track, album or playlist link. */
export function Songs({ url }: { url: string }) {
  // Shared links can carry a language prefix and a tracking code; keep neither.
  const [path, kind] = url.match(/(track|album|playlist|artist)\/\w+/) ?? [];
  if (!path) return null;

  return (
    <iframe
      title="Songs on Spotify"
      src={`https://open.spotify.com/embed/${path}?theme=0`}
      height={kind === "track" ? 152 : 352}
      loading="lazy"
      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
      className="block w-full rounded-xl bg-card [color-scheme:normal]"
    />
  );
}
