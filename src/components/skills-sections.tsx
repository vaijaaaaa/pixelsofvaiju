"use client";

import { Section } from "@/components/section";
import { TECH_ICONS } from "@/components/tech";
import { motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function SkillsSection({ skills }: { skills: string[] }) {
  const containerRef = useRef<HTMLUListElement>(null);
  const [resetKey, setResetKey] = useState(0);
  const [moved, setMoved] = useState(false);
  // Dragging blocks touch scrolling, so it is for mouse pointers only.
  const [canDrag, setCanDrag] = useState(false);

  useEffect(() => {
    setCanDrag(window.matchMedia("(hover: hover) and (pointer: fine)").matches);
  }, []);

  return (
    <Section
      id="skills"
      title="Skills"
      className="p-4 sm:p-6"
      action={
        moved ? (
          <button
            type="button"
            onClick={() => {
              setResetKey((prev) => prev + 1);
              setMoved(false);
            }}
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <RotateCcw aria-hidden="true" className="size-4" />
            Put them back
          </button>
        ) : (
          canDrag && (
            <span className="text-sm text-muted-foreground">Drag them</span>
          )
        )
      }
    >
      <ul ref={containerRef} className="flex flex-wrap gap-2">
        {skills.map((name) => {
          const Icon = TECH_ICONS[name];
          return (
            <motion.li
              key={`${name}-${resetKey}`}
              drag={canDrag}
              dragConstraints={containerRef}
              dragElastic={0.2}
              onDragStart={() => setMoved(true)}
              whileDrag={{ zIndex: 10 }}
              className={`relative flex select-none items-center gap-2 rounded-md border bg-background px-3 py-1.5 text-sm ${
                canDrag ? "cursor-grab active:cursor-grabbing" : ""
              }`}
            >
              <Icon
                aria-hidden="true"
                className="size-3.5 shrink-0 text-muted-foreground"
              />
              {name}
            </motion.li>
          );
        })}
      </ul>
    </Section>
  );
}
