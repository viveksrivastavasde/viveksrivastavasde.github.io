import { about, experience, person } from "@/data/profile";
import { Section } from "./Section";
import { Reveal, SectionHeader } from "./Reveal";

/** One label per role, oldest first like the story: "2021", "2021–25", "2026 – now". */
const years = experience
  .map(({ start, end }) => {
    const from = start.slice(0, 4);
    if (!end) return `${from} – now`;
    return end.startsWith(from) ? from : `${from}–${end.slice(2, 4)}`;
  })
  .reverse();

/** The career story as one row, oldest to newest, with the practical facts underneath. */
export function About() {
  return (
    <Section id="about">
      <SectionHeader eyebrow="About" title="Engineer first. Product thinker always." lede={about.mission} />
      <ol className="swipe gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-4" aria-label="Career story">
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
