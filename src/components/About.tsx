import { about, person } from "@/data/profile";
import { Section } from "./Section";
import { Reveal, SectionHeader } from "./Reveal";

const years = ["2021", "2021–25", "2025–26", "2026 —"];

/** The career story as one row, oldest to newest, with the practical facts underneath. */
export function About() {
  return (
    <Section id="about">
      <SectionHeader index="07" eyebrow="About" title="Engineer first. Product thinker always." lede={about.mission} />
      <ol className="swipe gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-4" tabIndex={0} aria-label="Career story">
        {about.story.map((p, i) => (
          <li key={years[i]}>
            <Reveal className="card card-hover h-full p-5">
              <p className="font-mono text-xs text-ember">{years[i]}</p>
              <p className="mt-3 text-sm leading-relaxed text-muted">{p}</p>
            </Reveal>
          </li>
        ))}
      </ol>
      <Reveal className="mt-4 text-sm leading-relaxed text-muted">
        <p>
          <span className="text-fg">{person.availability}.</span> Indian national, visa sponsorship required where applicable.{" "}
          {person.languages.join(" · ")}.
        </p>
      </Reveal>
    </Section>
  );
}
