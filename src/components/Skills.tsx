"use client";

import { motion } from "framer-motion";
import { lenses, skillGroups } from "@/data/profile";
import { Section } from "./Section";
import { useLens } from "./ui";
import { Reveal, SectionHeader } from "./Reveal";

/** Skills at this level or above are marked as everyday tools. */
const EVERYDAY = 90;

/** Every skill group at once. The group for the chosen role moves to the front and grows. */
export function Skills() {
  const { lens } = useLens();
  const ordered = [...skillGroups].sort((a, b) => Number(b.key === lens) - Number(a.key === lens));
  const lensLabel = lenses.find((l) => l.key === lens)?.label;

  return (
    <Section id="skills">
      <SectionHeader
        index="05"
        eyebrow="Skills"
        title="Depth where it matters, breadth everywhere else."
        lede={
          <>
            Ordered for a <span className="text-fg">{lensLabel}</span> role. Highlighted skills are the ones I use every day.
          </>
        }
      />
      <Reveal>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ordered.map((g, i) => (
            <motion.li layout key={g.name} transition={{ type: "spring", stiffness: 260, damping: 30 }} className={`card card-hover p-5 sm:p-6 ${i === 0 ? "sm:col-span-2" : ""}`}>
              <h3 className="text-sm font-medium">{g.name}</h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {g.skills.map((s) => (
                  <li key={s.name} className={`chip ${s.level >= EVERYDAY ? "border-ember/40 bg-ember-soft text-fg" : ""}`}>
                    {s.name}
                    {s.level >= EVERYDAY && <span className="sr-only"> (everyday tool)</span>}
                  </li>
                ))}
              </ul>
            </motion.li>
          ))}
        </ul>
      </Reveal>
    </Section>
  );
}
