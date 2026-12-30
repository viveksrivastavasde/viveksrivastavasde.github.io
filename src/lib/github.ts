import { person } from "@/data/profile";

export type Repo = {
  name: string;
  description: string | null;
  url: string;
  language: string | null;
  pushedAt: string;
};

export type GitHubStats = {
  ok: boolean;
  publicRepos: number;
  since: string;
  /** Null when the repositories could not be loaded. */
  totalStars: number | null;
  languages: { name: string; count: number }[];
  recent: Repo[];
  contributions: { total: number; days: { date: string; count: number; level: number }[] };
};

const headers: HeadersInit = {
  Accept: "application/vnd.github+json",
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
};

const REVALIDATE = 60 * 60 * 6; // refresh every 6 hours (ISR)

async function getJSON<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, { headers, next: { revalidate: REVALIDATE } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

/** Every public repository, newest push first. The API returns at most 100 per page. */
async function getRepos(id: number): Promise<ApiRepo[] | null> {
  const all: ApiRepo[] = [];
  for (let page = 1; page <= 10; page++) {
    const batch = await getJSON<ApiRepo[]>(`https://api.github.com/user/${id}/repos?per_page=100&sort=pushed&page=${page}`);
    if (!batch) return null;
    all.push(...batch);
    if (batch.length < 100) break;
  }
  return all;
}

type ApiRepo = {
  name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  language: string | null;
  pushed_at: string;
  fork: boolean;
};

export async function getGitHubStats(): Promise<GitHubStats> {
  const id = person.githubId;
  const [profile, repos] = await Promise.all([
    getJSON<{ login: string; public_repos: number; created_at: string }>(
      `https://api.github.com/user/${id}`,
    ),
    getRepos(id),
  ]);
  // The contributions service only accepts a login, so use the current one from the API.
  const login = profile?.login ?? person.githubUsername;
  const contrib = await getJSON<{ total: Record<string, number>; contributions: { date: string; count: number; level: number }[] }>(
    `https://github-contributions-api.jogruber.de/v4/${login}?y=last`,
  );

  // Forks are other people's work, so they count towards neither languages nor stars.
  const own = (repos ?? []).filter((r) => !r.fork);
  const toRepo = (r: ApiRepo): Repo => ({
    name: r.name,
    description: r.description,
    url: r.html_url,
    language: r.language,
    pushedAt: r.pushed_at,
  });
  const langCount = new Map<string, number>();
  for (const r of own) if (r.language) langCount.set(r.language, (langCount.get(r.language) ?? 0) + 1);

  const days = contrib?.contributions ?? [];
  return {
    ok: Boolean(profile && repos),
    publicRepos: profile?.public_repos ?? 160,
    since: profile?.created_at?.slice(0, 4) ?? "2018",
    totalStars: repos && own.reduce((n, r) => n + r.stargazers_count, 0),
    languages: [...langCount.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 6),
    // The repository named after the account only holds the GitHub profile README.
    recent: own.filter((r) => r.name !== login).slice(0, 4).map(toRepo),
    contributions: {
      total: days.reduce((n, d) => n + d.count, 0),
      days: days.slice(-371),
    },
  };
}
