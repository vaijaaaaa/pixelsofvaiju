import { Banner } from "@/components/banner";
import { Entry, type EntryProps } from "@/components/entry";
import { GithubHeatmap } from "@/components/github-heatmap";
import { Icons } from "@/components/icons";
import { ModeToggle } from "@/components/mode-toggle";
import { Projects } from "@/components/projects";
import { RecentFilms } from "@/components/recent-films";
import { Section } from "@/components/section";
import { Skills } from "@/components/skills";
import { Songs } from "@/components/songs";
import { Button } from "@/components/ui/button";
import { DATA } from "@/data/resume";
import {
  ArrowUpRight,
  CalendarDays,
  FileText,
  Mail,
  MapPin,
} from "lucide-react";
import Image from "next/image";
import {
  SiCodechef,
  SiGeeksforgeeks,
  SiLeetcode,
  SiLetterboxd,
} from "react-icons/si";

const { contact, reading } = DATA;

// Brand colours for hover, lightened or darkened where one theme would hide them.
const socials = [
  {
    name: "GitHub",
    url: contact.github,
    icon: Icons.github,
    brand: "[--brand:#181717] dark:[--brand:#ffffff]",
  },
  {
    name: "X",
    url: contact.x,
    icon: Icons.x,
    brand: "[--brand:#000000] dark:[--brand:#ffffff]",
  },
  {
    name: "LinkedIn",
    url: contact.linkedin,
    icon: Icons.linkedin,
    brand: "[--brand:#0a66c2] dark:[--brand:#4da3f5]",
  },
  {
    name: "LeetCode",
    url: contact.leetcode,
    icon: SiLeetcode,
    brand: "[--brand:#a86400] dark:[--brand:#ffa116]",
  },
  {
    name: "CodeChef",
    url: contact.codechef,
    icon: SiCodechef,
    brand: "[--brand:#5b4638] dark:[--brand:#d0a27c]",
  },
  {
    name: "GeeksforGeeks",
    url: contact.geeksforgeeks,
    icon: SiGeeksforgeeks,
    brand: "[--brand:#2f8d46] dark:[--brand:#3fb862]",
  },
  {
    name: "Letterboxd",
    url: `https://letterboxd.com/${DATA.letterboxd.username}/`,
    icon: SiLetterboxd,
    brand: "[--brand:#00802f] dark:[--brand:#00e054]",
  },
];

export default function Page() {
  return (
    <main>
      <Banner />

      <header className="rule flex gap-3 p-3">
        <div className="frame shrink-0 self-start">
          <Image
            src={DATA.avatarUrl}
            alt="The Hubble Space Telescope"
            width={88}
            height={88}
            priority
            className="size-[72px] rounded-lg sm:size-[88px]"
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-end pb-1.5">
          <h1 className="text-[25px] font-bold leading-8">{DATA.name}</h1>
          <p className="text-sm text-muted-foreground">{DATA.role}</p>
        </div>
        <div className="absolute bottom-[18px] right-3 top-2 flex flex-col items-end justify-between">
          <div className="flex items-center">
            <a
              href={DATA.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <FileText aria-hidden="true" className="size-4" />
              Resume
            </a>
            <ModeToggle />
          </div>
          <p className="hidden items-center gap-1.5 text-sm text-muted-foreground sm:flex">
            <MapPin aria-hidden="true" className="size-3.5" />
            {DATA.location}
          </p>
        </div>
      </header>

      <div className="rule px-3 pb-1 pt-5">
        <div className="space-y-2 text-pretty text-foreground/90">
          {DATA.summary.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <ContactButtons />
        <ul className="mt-5 flex flex-wrap gap-2">
          {socials.map(({ name, url, icon: Icon, brand }) => (
            <li key={name}>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className={`group inline-flex items-center gap-2 rounded-md bg-secondary px-2 py-1 text-sm font-medium text-secondary-foreground transition-colors hover:bg-[color-mix(in_srgb,var(--brand)_18%,hsl(var(--secondary)))] hover:text-foreground ${brand}`}
              >
                <Icon
                  aria-hidden="true"
                  className="size-4 fill-current transition-colors group-hover:text-[var(--brand)] group-focus-visible:text-[var(--brand)]"
                />
                {name}
              </a>
            </li>
          ))}
        </ul>
        <h2 className="sr-only">GitHub activity</h2>
        <div className="mt-5">
          <GithubHeatmap username="vaijaaaaa" />
        </div>
      </div>

      <Section id="experience" title="Experience">
        <Entries items={DATA.experience} expanded />
      </Section>

      <Section id="projects" title="Projects">
        <Projects projects={DATA.projects} />
      </Section>

      <Section id="skills" title="Skills" className="p-3">
        <Skills skills={DATA.skills} />
      </Section>

      <Section id="hackathons" title="Hackathons" note="10+ attended">
        <Entries items={DATA.hackathons} />
      </Section>

      <Section id="volunteering" title="Volunteering">
        <Entries items={DATA.volunteering} />
      </Section>

      <Section id="education" title="Education">
        <Entries items={DATA.education} />
      </Section>

      <Section
        id="movies"
        title="Movies"
        note={
          <NoteLink
            href={`https://letterboxd.com/${DATA.letterboxd.username}/`}
          >
            Letterboxd
          </NoteLink>
        }
        className="py-3"
      >
        <RecentFilms {...DATA.letterboxd} />
      </Section>

      {DATA.spotify && (
        <Section
          id="songs"
          title="Songs"
          note={<NoteLink href={DATA.spotify}>Spotify</NoteLink>}
          className="p-3"
        >
          <Songs url={DATA.spotify} />
        </Section>
      )}

      <Section id="reading" title="Currently reading">
        <a
          href={reading.url}
          target="_blank"
          rel="noopener noreferrer"
          className="m-1 flex items-center gap-3 rounded-md p-2 transition-colors hover:bg-card"
        >
          {/* The cover file has a decorated margin, so crop into the book. */}
          <span className="h-14 w-[42px] shrink-0 overflow-hidden rounded">
            <Image
              src={reading.cover}
              alt=""
              width={96}
              height={128}
              className="h-full w-full scale-125 object-cover"
            />
          </span>
          <span>
            <span className="block text-[17px] font-bold leading-6">
              {reading.title}
            </span>
            <span className="block text-sm text-muted-foreground">
              {reading.author}
            </span>
          </span>
        </a>
      </Section>

      <Section id="contact" title="Contact" className="px-3 py-5">
        <p className="text-pretty text-foreground/90">
          Want to chat? Send me a direct question on{" "}
          <TextLink href={contact.x}>X</TextLink>,{" "}
          <TextLink href={contact.call}>book a call</TextLink> or{" "}
          <TextLink href={`mailto:${contact.email}`}>email me</TextLink>, and
          I&apos;ll reply when I can.
        </p>
      </Section>
      <div className="rule" />
    </main>
  );
}

function ContactButtons() {
  return (
    <div className="mt-5 flex flex-wrap gap-2">
      <Button asChild size="sm" className="gap-1.5 text-sm">
        <a href={contact.call} target="_blank" rel="noopener noreferrer">
          <CalendarDays aria-hidden="true" className="size-4" />
          Book an intro call
        </a>
      </Button>
      <Button asChild size="sm" variant="outline" className="gap-1.5 text-sm">
        <a href={`mailto:${contact.email}`}>
          <Mail aria-hidden="true" className="size-4" />
          Send an email
        </a>
      </Button>
    </div>
  );
}

function NoteLink({ href, children }: { href: string; children: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
    >
      {children}
      <ArrowUpRight aria-hidden="true" className="size-3.5" />
    </a>
  );
}

function TextLink({ href, children }: { href: string; children: string }) {
  return (
    <a
      href={href}
      target={href.startsWith("http") ? "_blank" : undefined}
      rel="noopener noreferrer"
      className="font-medium underline underline-offset-4 hover:text-foreground"
    >
      {children}
    </a>
  );
}

function Entries({
  items,
  expanded,
}: {
  items: EntryProps[];
  expanded?: boolean;
}) {
  return (
    <div className="divide-y divide-dashed">
      {items.map((item) => (
        <Entry key={item.title} {...item} expanded={expanded} />
      ))}
    </div>
  );
}
