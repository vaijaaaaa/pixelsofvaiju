import { iconId, TECH_ICONS } from "@/components/tech";

export const dynamic = "force-static";

/** Every skill logo in one cached file, so the page itself stays small. */
export async function GET() {
  // Next.js rejects a static import of react-dom/server here.
  const { renderToStaticMarkup } = await import("react-dom/server");
  const symbols = Object.entries(TECH_ICONS).map(([name, Icon]) =>
    renderToStaticMarkup(<Icon id={iconId(name)} />)
      .replace(/^<svg/, "<symbol")
      .replace(/<\/svg>$/, "</symbol>")
      .replace(/ (?:height|width)="1em"/g, ""),
  );
  return new Response(
    `<svg xmlns="http://www.w3.org/2000/svg">${symbols.join("")}</svg>`,
    { headers: { "Content-Type": "image/svg+xml" } },
  );
}
