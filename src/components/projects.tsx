"use client";

import { Button } from "@/components/ui/button";
import type { Project } from "@/data/resume";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

const FIRST = 4;

export function Projects({ projects }: { projects: Project[] }) {
  const [all, setAll] = useState(false);
  const shown = all ? projects : projects.slice(0, FIRST);

  return (
    <>
      <ul className="grid sm:grid-cols-2">
        {shown.map((project, i) => (
          <li
            key={project.title}
            className={`border-dashed ${i > 0 ? "border-t" : ""} ${
              i === 1 ? "sm:border-t-0" : ""
            } sm:odd:border-r`}
          >
            <ProjectCard project={project} />
          </li>
        ))}
      </ul>
      {projects.length > FIRST && (
        <div className="rule flex justify-center py-3">
          <Button
            size="sm"
            aria-expanded={all}
            onClick={() => setAll(!all)}
            className="text-sm"
          >
            {all ? "Show less" : "View all"}
          </Button>
        </div>
      )}
    </>
  );
}

function ProjectCard({ project }: { project: Project }) {
  const { title, description, technologies, website, source, image } = project;

  return (
    <article className="group flex h-full flex-col p-3">
      <a
        href={website ?? source}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={-1}
        aria-hidden="true"
        className="frame block"
      >
        <span className="block overflow-hidden rounded-lg bg-card px-5 pt-9">
          <span className="relative block aspect-[2.2] overflow-hidden rounded-t-lg border border-b-0 transition-transform duration-300 ease-out motion-safe:group-hover:-translate-y-1.5">
            <Image
              src={image}
              alt=""
              fill
              sizes="(min-width: 640px) 290px, 85vw"
              className="object-cover object-top"
            />
          </span>
        </span>
      </a>
      <div className="flex flex-1 flex-col px-1.5 pt-2.5">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-[17px] font-bold">{title}</h3>
          {website && (
            <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
              <span className="size-1.5 rounded-full bg-green-600 dark:bg-green-500" />
              Live
            </span>
          )}
        </div>
        <p className="mt-0.5 text-pretty text-sm text-muted-foreground">
          {description}
        </p>
        <p className="mt-2 text-pretty text-[13px] leading-5 text-foreground/80">
          {technologies.join(", ")}
        </p>
        <div className="mt-auto flex gap-5 pt-2 text-sm">
          {website && (
            <ProjectLink href={website} label={`View ${title}`}>
              View project
            </ProjectLink>
          )}
          <ProjectLink href={source} label={`${title} source code`}>
            Source code
          </ProjectLink>
        </div>
      </div>
    </article>
  );
}

function ProjectLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="inline-flex items-center gap-1 text-muted-foreground transition-colors hover:text-foreground"
    >
      {children}
      <ArrowUpRight aria-hidden="true" className="size-3.5" />
    </a>
  );
}
