import { ModeToggle } from "@/components/mode-toggle";
import { DATA } from "@/data/resume";
import Link from "next/link";

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <header className="flex h-12 items-center justify-between px-3">
        <Link href="/" className="font-bold underline-offset-4 hover:underline">
          {DATA.name}
        </Link>
        <ModeToggle />
      </header>
      <main className="rule px-3 py-10">{children}</main>
    </>
  );
}
