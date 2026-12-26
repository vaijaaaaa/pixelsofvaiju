import type { IconType } from "react-icons";
import { FaAws, FaJava, FaPython } from "react-icons/fa";
import { GiBearFace } from "react-icons/gi";
import {
  SiClerk,
  SiDaisyui,
  SiDocker,
  SiDrizzle,
  SiExpo,
  SiExpress,
  SiFigma,
  SiGithub,
  SiJavascript,
  SiMongodb,
  SiNextdotjs,
  SiNodedotjs,
  SiPostgresql,
  SiPrisma,
  SiReact,
  SiRedis,
  SiRedux,
  SiShadcnui,
  SiSocketdotio,
  SiSupabase,
  SiTailwindcss,
  SiTypescript,
  SiVite,
} from "react-icons/si";
import { TbBrandReactNative } from "react-icons/tb";
import { VscDatabase } from "react-icons/vsc";

/** One logo per technology, used by both the skills list and the projects. */
export const TECH_ICONS: Record<string, IconType> = {
  AWS: FaAws,
  BullMQ: VscDatabase,
  Clerk: SiClerk,
  Convex: VscDatabase,
  DaisyUI: SiDaisyui,
  Docker: SiDocker,
  "Drizzle ORM": SiDrizzle,
  Expo: SiExpo,
  "Express.js": SiExpress,
  Figma: SiFigma,
  GitHub: SiGithub,
  Java: FaJava,
  JavaScript: SiJavascript,
  MongoDB: SiMongodb,
  "Next.js": SiNextdotjs,
  "Node.js": SiNodedotjs,
  PostgreSQL: SiPostgresql,
  Prisma: SiPrisma,
  Python: FaPython,
  React: SiReact,
  "React Native": TbBrandReactNative,
  Redis: SiRedis,
  "Redux Toolkit": SiRedux,
  "Shadcn UI": SiShadcnui,
  "Socket.io": SiSocketdotio,
  Supabase: SiSupabase,
  "Tailwind CSS": SiTailwindcss,
  TypeScript: SiTypescript,
  Vite: SiVite,
  Zustand: GiBearFace,
};

/** The logo's id in /tech-icons.svg. */
export const iconId = (name: string) => name.replace(/\W/g, "-");
