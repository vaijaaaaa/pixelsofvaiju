import { CopyEmail } from "@/components/copy-email";
import { Entry, type EntryProps } from "@/components/entry";
import { GithubHeatmap } from "@/components/github-heatmap";
import { Icons } from "@/components/icons";
import { PixelBanner } from "@/components/pixel-banner";
import { Projects } from "@/components/projects";
import { Section } from "@/components/section";
import { SkillsSection } from "@/components/skills-sections";
import { Button } from "@/components/ui/button";
import { DATA } from "@/data/resume";
import { CalendarDays, Mail } from "lucide-react";
import Image from "next/image";

const { contact, reading } = DATA;

const socials = [
  { name: "GitHub", url: contact.github, icon: Icons.github },
  { name: "LinkedIn", url: contact.linkedin, icon: Icons.linkedin },
  { name: "X", url: contact.x, icon: Icons.x },
];

export default function Page() {
  return (
    <main>
      <div className="p-2">
        <PixelBanner />
      </div>

      <div className="rule flex items-center gap-4 px-4 py-4 sm:px-6">
        <Image
          src={DATA.avatarUrl}
          alt="The Hubble Space Telescope against black space"
          width={80}
          height={80}
          priority
          className="size-20 rounded-md"
        />
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">{DATA.name}</h1>
          <p className="text-muted-foreground">{DATA.role}</p>
        </div>
      </div>

      <div className="rule space-y-6 px-4 py-6 sm:px-6">
        <div className="max-w-[60ch] space-y-2 text-pretty leading-relaxed">
          {DATA.summary.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <ContactButtons />
          <CopyEmail email={contact.email} />
        </div>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {socials.map(({ name, url, icon: Icon }) => (
            <li key={name}>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
              >
                <Icon aria-hidden="true" className="size-4 fill-current" />
                {name}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="rule px-4 py-6 sm:px-6">
        <h2 className="sr-only">GitHub activity</h2>
        <GithubHeatmap username="vaijaaaaa" />
      </div>

      <Section id="projects" title="Projects">
        <Projects projects={DATA.projects} />
      </Section>

      <Section id="experience" title="Work">
        <Entries items={DATA.experience} defaultOpen />
      </Section>

      <SkillsSection skills={DATA.skills} />

      <Section id="hackathons" title="Hackathons">
        <p className="border-b px-4 py-4 text-sm text-muted-foreground sm:px-6">
          I took part in more than 10 hackathons at university. Here are four.
        </p>
        <Entries items={DATA.hackathons} />
      </Section>

      <Section id="volunteering" title="Volunteering">
        <Entries items={DATA.volunteering} />
      </Section>

      <Section id="education" title="Education">
        <Entries items={DATA.education} />
        <p className="border-t px-4 py-4 text-sm leading-relaxed text-muted-foreground sm:px-6">
          I also solved hundreds of problems along the way, on{" "}
          {DATA.codingProfiles.map((profile, i) => (
            <span key={profile.name}>
              {i > 0 && (i === DATA.codingProfiles.length - 1 ? " and " : ", ")}
              <a
                href={profile.url}
                target="_blank"
                rel="noopener noreferrer"
                className="link"
              >
                {profile.name}
              </a>
            </span>
          ))}
          .
        </p>
      </Section>

      <Section id="reading" title="Reading now">
        <a
          href={reading.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-4 px-4 py-4 transition-colors hover:bg-card sm:px-6"
        >
          {/* The cover file has a decorated margin, so crop into the book. */}
          <span className="h-16 w-12 shrink-0 overflow-hidden rounded-sm">
            <Image
              src={reading.cover}
              alt=""
              width={96}
              height={128}
              className="h-full w-full scale-125 object-cover"
            />
          </span>
          <span>
            <span className="block font-semibold">{reading.title}</span>
            <span className="block text-sm text-muted-foreground">
              {reading.author}
            </span>
          </span>
        </a>
      </Section>

      <Section id="contact" title="Contact" className="space-y-6 px-4 py-8 sm:px-6">
        <p className="max-w-[60ch] text-pretty leading-relaxed">
          Want to chat? Send me a direct question{" "}
          <a
            href={contact.x}
            target="_blank"
            rel="noopener noreferrer"
            className="link"
          >
            on X
          </a>{" "}
          and I&apos;ll reply when I can. You can also book a call or email me.
        </p>
        <ContactButtons />
      </Section>
    </main>
  );
}

function ContactButtons() {
  return (
    <div className="flex flex-wrap gap-3">
      <Button asChild className="gap-2">
        <a href={contact.call} target="_blank" rel="noopener noreferrer">
          <CalendarDays aria-hidden="true" className="size-4" />
          Book an intro call
        </a>
      </Button>
      <Button asChild variant="outline" className="gap-2">
        <a href={`mailto:${contact.email}`}>
          <Mail aria-hidden="true" className="size-4" />
          Send an email
        </a>
      </Button>
    </div>
  );
}

function Entries({
  items,
  defaultOpen,
}: {
  items: EntryProps[];
  defaultOpen?: boolean;
}) {
  return (
    <div className="divide-y">
      {items.map((item) => (
        <Entry key={item.title} {...item} defaultOpen={defaultOpen} />
      ))}
    </div>
  );
}
