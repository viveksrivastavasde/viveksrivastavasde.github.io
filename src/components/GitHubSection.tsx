import { codingProfiles, person, projects } from "@/data/profile";
import { getGitHubStats } from "@/lib/github";
import { Section } from "./Section";
import { Reveal, SectionHeader } from "./Reveal";
import { ArrowUpRight, GitHubIcon } from "./Icons";

const levelFill = ["rgba(255,255,255,0.05)", "rgba(255,122,69,0.25)", "rgba(255,122,69,0.45)", "rgba(255,122,69,0.7)", "#ff7a45"];

/** One SVG path per intensity level (5 nodes instead of ~370) keeps the DOM light. */
function Heatmap({ days, total }: { days: { date: string; level: number }[]; total: number }) {
  const cell = 11;
  const gap = 3;
  const offset = days.length ? new Date(days[0].date).getUTCDay() : 0;
  const paths = levelFill.map(() => "");
  days.forEach((d, i) => {
    const idx = i + offset;
    const x = Math.floor(idx / 7) * (cell + gap);
    const y = (idx % 7) * (cell + gap);
    const lvl = Math.min(4, Math.max(0, d.level));
    paths[lvl] += `M${x + 2} ${y}h${cell - 4}a2 2 0 0 1 2 2v${cell - 4}a2 2 0 0 1-2 2h-${cell - 4}a2 2 0 0 1-2-2v-${cell - 4}a2 2 0 0 1 2-2z`;
  });
  const weeks = Math.ceil((days.length + offset) / 7);
  const W = weeks * (cell + gap);
  // A month is named above the first full week that starts in it.
  const months = Array.from({ length: weeks }, (_, w) => days[Math.max(0, w * 7 - offset)]?.date ?? "")
    .map((date, w, all) => ({ w, date, isNew: w > 0 && date.slice(0, 7) !== all[w - 1].slice(0, 7) }))
    .filter((m) => m.isNew && m.w < weeks - 1);
  return (
    <svg viewBox={`0 -16 ${W} ${7 * (cell + gap) + 16 - gap}`} className="w-full" style={{ minWidth: W, direction: "ltr" }} role="img" aria-label={`${total} contributions in the last year`}>
      {months.map((m) => (
        <text key={m.date} x={m.w * (cell + gap)} y={-6} fontSize="9" fill="var(--color-faint)" fontFamily="var(--font-mono)">
          {new Date(m.date).toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" })}
        </text>
      ))}
      {paths.map((d, i) => (d ? <path key={i} d={d} fill={levelFill[i]} /> : null))}
    </svg>
  );
}
const langColor: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  "C++": "#f34b7d",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Python: "#3572A5",
  "Jupyter Notebook": "#DA5B0B",
};

/** GitHub intelligence dashboard — server-rendered, revalidated every 6 hours. */
export async function GitHubSection() {
  const gh = await getGitHubStats();
  const maxLang = Math.max(1, ...gh.languages.map((l) => l.count));

  const stats = [
    { label: "Public repositories", value: gh.publicRepos },
    { label: "Stars on my own repositories", value: gh.totalStars },
    { label: "Contributions (12 mo)", value: gh.contributions.total || null },
    { label: "On GitHub since", value: gh.since },
  ].filter((s) => s.value !== null); // A figure that could not be loaded is left out, not shown as zero.

  return (
    <Section id="github">
      <SectionHeader
        eyebrow="GitHub"
        title="What I am building in the open."
        lede="From the GitHub API, refreshed daily, plus the algorithm practice behind it."
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <Reveal key={s.label}>
            <div className="card h-full p-4 sm:p-5">
              <p className="text-3xl font-semibold tracking-tight">{s.value}</p>
              <p className="mt-1 text-xs text-muted">{s.label}</p>
            </div>
          </Reveal>
        ))}
      </div>

      {gh.contributions.days.length > 0 && (
        <Reveal className="card mt-4 p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm font-medium">Contribution activity</p>
            <div className="flex items-center gap-1.5 text-[11px] text-faint" aria-hidden="true">
              <span className="mr-0.5">Less</span>
              {levelFill.map((fill) => (
                <span key={fill} className="h-[11px] w-[11px] rounded-[2px]" style={{ background: fill }} />
              ))}
              <span className="ml-0.5">More</span>
            </div>
          </div>
          {/* dir=rtl starts the scroll at the most recent weeks on narrow screens */}
          <div className="overflow-x-auto pb-1" dir="rtl">
            <Heatmap days={gh.contributions.days} total={gh.contributions.total} />
          </div>
        </Reveal>
      )}

      {gh.recent.length > 0 && (
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[1fr_1.6fr]">
        <Reveal className="card p-6">
          <p className="mb-5 text-sm font-medium">Languages across repositories</p>
          <ul className="space-y-4">
            {gh.languages.slice(0, 5).map((l) => (
              <li key={l.name}>
                <div className="mb-1.5 flex justify-between text-xs">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full" style={{ background: langColor[l.name] ?? "#9a9ca6" }} />
                    {l.name}
                  </span>
                  <span className="font-mono text-faint">{l.count}</span>
                </div>
                <div className="h-1 rounded-full bg-white/5">
                  <div className="h-full rounded-full" style={{ width: `${(l.count / maxLang) * 100}%`, background: langColor[l.name] ?? "#9a9ca6" }} />
                </div>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal className="card p-6">
          <div className="mb-5 flex items-center justify-between">
            <p className="text-sm font-medium">Recently active repositories</p>
            <a href={person.socials.github} target="_blank" rel="noopener noreferrer" className="-my-1.5 flex items-center gap-1.5 py-1.5 text-xs text-muted hover:text-fg">
              <GitHubIcon className="h-3.5 w-3.5" /> @{person.githubUsername}
            </a>
          </div>
          <ul className="divide-y divide-line">
            {gh.recent.map((r) => (
              <li key={r.name}>
                <a href={r.url} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm group-hover:text-ember">{r.name}</p>
                    <p className="truncate text-xs text-muted">{projects.find((p) => p.github?.endsWith(`/${r.name}`))?.tagline ?? r.description ?? r.language ?? "—"}</p>
                  </div>
                  <time dateTime={r.pushedAt} className="shrink-0 font-mono text-xs text-muted">
                    {new Date(r.pushedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                  </time>
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
      )}

      {/* Coding profile dashboard */}
      <div id="coding" className="mt-4">
        <div className="grid gap-2.5 sm:grid-cols-3 sm:gap-4">
          {codingProfiles.filter((p) => p.name !== "GitHub").map((p) => {
            const inner = (
              // Phones: label and detail on the left, number on the right. Wider: stacked, number in the middle.
              <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 sm:block">
                <p className="eyebrow">
                  {p.name}
                  {p.url && <ArrowUpRight className="ml-1.5 inline h-4 w-4 text-faint transition group-hover:text-ember sm:absolute sm:right-5 sm:top-5" />}
                </p>
                <p className="row-span-2 text-2xl font-semibold tracking-tight sm:mt-2">{p.stat}</p>
                <p className="mt-1 text-xs text-muted">{p.detail}</p>
              </div>
            );
            return (
              <Reveal key={p.name}>
                {p.url ? (
                  <a href={p.url} target="_blank" rel="noopener noreferrer" className="card card-hover group relative block h-full px-5 py-4 sm:py-5">{inner}</a>
                ) : (
                  <div className="card relative h-full px-5 py-4 sm:py-5">{inner}</div>
                )}
              </Reveal>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
