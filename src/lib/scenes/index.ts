import hampi from "./hampi";
import type { MakeScene } from "./kit";

/** Banner scenes in tab order; the first is the default. The rest load when picked. */
export const SCENES: {
  id: string;
  name: string;
  alt: string;
  load: () => Promise<{ default: MakeScene }>;
}[] = [
  {
    id: "hampi",
    name: "Hampi",
    alt: "The Virupaksha temple tower in Hampi among boulder hills, with the stone chariot by the river",
    load: () => Promise.resolve({ default: hampi }),
  },
  {
    id: "chariot",
    name: "Stone chariot",
    alt: "The stone chariot of the Vittala temple in Hampi, with a stone elephant on each side",
    load: () => import("./chariot"),
  },
  {
    id: "ghats",
    name: "Western Ghats",
    alt: "Two trekkers at the top of a green peak in the misty Western Ghats",
    load: () => import("./ghats"),
  },
  {
    id: "jog-falls",
    name: "Jog Falls",
    alt: "The four streams of Jog Falls dropping down a forested cliff into mist",
    load: () => import("./jog-falls"),
  },
  {
    id: "mysuru",
    name: "Mysuru Palace",
    alt: "Mysuru Palace with a decorated Dasara elephant walking past",
    load: () => import("./mysuru"),
  },
  {
    id: "vidhana-soudha",
    name: "Vidhana Soudha",
    alt: "Vidhana Soudha in Bengaluru among pink trumpet trees, with an auto rickshaw driving by",
    load: () => import("./vidhana-soudha"),
  },
];
