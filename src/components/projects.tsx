"use client";

import { TECH_ICONS } from "@/components/tech";
import { Button } from "@/components/ui/button";
import type { Project } from "@/data/resume";
import Image from "next/image";
import { useState } from "react";

const FIRST = 4;

export function Projects({ projects }: { projects: Project[] }) {
  const [all, setAll] = useState(false);
  const shown = all ? projects : projects.slice(0, FIRST);

  return (
    <>
      <ul className="grid gap-px bg-border sm:grid-cols-2">
        {shown.map((project) => (
          <li key={project.title} className="bg-background">
            <ProjectCell project={project} />
          </li>
        ))}
      </ul>
      {projects.length > FIRST && (
        <div className="flex justify-center border-t py-4">
          <Button
            variant="outline"
            aria-expanded={all}
            onClick={() => setAll(!all)}
          >
            {all ? "Show fewer projects" : `Show all ${projects.length} projects`}
          </Button>
        </div>
      )}
    </>
  );
}

function ProjectCell({ project }: { project: Project }) {
  const { title, year, description, technologies, website, source, image } =
    project;

  return (
    <article className="flex h-full flex-col p-4 sm:p-6">
      <a
        href={website ?? source}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={-1}
        aria-hidden="true"
        className="relative block aspect-[16/10] overflow-hidden rounded-md border"
      >
        <Image
          src={image}
          alt=""
          fill
          sizes="(min-width: 768px) 310px, (min-width: 640px) 45vw, 90vw"
          className="object-cover object-top"
        />
      </a>
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <h3 className="font-semibold">{title}</h3>
        <span className="text-sm tabular-nums text-muted-foreground">
          {year}
        </span>
      </div>
      <p className="mt-1 text-pretty text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
      <div className="mt-auto flex items-center justify-between gap-3 pt-4">
        <ul className="flex flex-wrap gap-1.5 text-muted-foreground">
          {technologies.map((name) => {
            const Icon = TECH_ICONS[name];
            return (
              <li key={name} title={name}>
                <Icon aria-hidden="true" className="size-4" />
                <span className="sr-only">{name}</span>
              </li>
            );
          })}
        </ul>
        <div className="flex shrink-0 gap-3 text-sm">
          {website && (
            <a
              href={website}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${title} website`}
              className="link"
            >
              Website
            </a>
          )}
          <a
            href={source}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${title} source code`}
            className="link"
          >
            Source
          </a>
        </div>
      </div>
    </article>
  );
}
