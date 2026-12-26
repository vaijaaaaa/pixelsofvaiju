import { ModeToggle } from "@/components/mode-toggle";
import { DATA } from "@/data/resume";
import Link from "next/link";

const linkClass =
  "py-2 text-muted-foreground transition-colors hover:text-foreground";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b bg-background">
      <nav
        aria-label="Main"
        className="flex h-12 items-center justify-between pl-4 pr-2 text-sm sm:pl-6 sm:pr-4"
      >
        <div className="flex gap-4 sm:gap-6">
          <Link href="/" className={linkClass}>
            Home
          </Link>
          <Link href="/#projects" className={linkClass}>
            Projects
          </Link>
          <Link href="/#experience" className={linkClass}>
            Work
          </Link>
          <Link href="/#contact" className={linkClass}>
            Contact
          </Link>
          <a
            href={DATA.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            Resume
          </a>
        </div>
        <ModeToggle />
      </nav>
    </header>
  );
}
