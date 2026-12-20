import { EmptyState, RepoCard, SectionRule } from "@/components/repo-card";
import { PageShell } from "@/components/page-shell";
import { cacheReadModel } from "@/lib/data/cache";
import { formatDate, formatNumber, getReposForDate, getTimeline } from "@/lib/queries";
import Link from "next/link";

export default function Page({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  return (
    <PageShell>
      <TimelinePage searchParams={searchParams} />
    </PageShell>
  );
}

async function TimelinePage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  const params = await searchParams;
  return <CachedTimeline date={params.date ?? ""} />;
}

async function CachedTimeline({ date }: { date: string }) {
  "use cache";
  cacheReadModel("catalog", "hours");
  const timeline = await getTimeline(45);
  const selected = date || timeline[0]?.discovery_date;
  const dayRepos = selected ? await getReposForDate(selected) : [];

  const totalWindow = timeline.reduce((sum, d) => sum + d.repositories_discovered, 0);
  const avgPerDay = timeline.length ? Math.round(totalWindow / timeline.length) : 0;
  const peak = timeline.reduce(
    (best, d) => (d.repositories_discovered > best.repositories_discovered ? d : best),
    timeline[0] ?? { discovery_date: "", repositories_discovered: 0, posts_count: 0 }
  );
  const maxDayCount = Math.max(...timeline.map((d) => d.repositories_discovered), 1);
  const selectedTotalStars = dayRepos.reduce((sum, r) => sum + (r.stars ?? 0), 0);

  return (
    <div className="space-y-8">
      <SectionRule title="Discoveries" kicker="Day-by-day archive" />
      <p className="max-w-2xl font-sans text-sm text-[var(--ink-muted)]">
        Each day is a dispatch from the channels — click any date below to inspect
        the repositories first surfaced on that date.
      </p>

      <div className="grid gap-px border border-[var(--rule)] bg-[var(--rule)] sm:grid-cols-3">
        <div className="bg-[var(--paper)] px-5 py-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
            Last {timeline.length} days
          </p>
          <p className="mt-1.5 font-serif text-2xl tabular-nums">
            {formatNumber(totalWindow)} repos
          </p>
        </div>
        <div className="bg-[var(--paper)] px-5 py-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
            Daily average
          </p>
          <p className="mt-1.5 font-serif text-2xl tabular-nums">
            {formatNumber(avgPerDay)} / day
          </p>
        </div>
        <div className="bg-[var(--paper)] px-5 py-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
            Peak day
          </p>
          <p className="mt-1.5 font-serif text-2xl tabular-nums">
            {peak.discovery_date ? `${formatNumber(peak.repositories_discovered)} · ${formatDate(peak.discovery_date)}` : "—"}
          </p>
        </div>
      </div>

      <div className="grid gap-10 lg:grid-cols-[1fr_1.35fr]">
        <div className="border border-[var(--rule)] bg-[var(--paper-elevated)] p-4">
          <div className="mb-3 flex items-center justify-between border-b border-[var(--rule)] pb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-faint)]">
            <span>Date</span>
            <span>Discoveries</span>
          </div>
          <ul className="max-h-[42rem] space-y-1.5 overflow-y-auto pr-1">
            {timeline.map((d) => {
              const isSelected = selected === d.discovery_date;
              const pct = Math.max(4, Math.round((d.repositories_discovered / maxDayCount) * 100));
              return (
                <li key={d.discovery_date}>
                  <Link
                    href={`/timeline?date=${d.discovery_date}`}
                    className={
                      isSelected
                        ? "grid grid-cols-[6.5rem_1fr_3rem] items-center gap-3 rounded-sm bg-[var(--paper)] px-2 py-1.5 font-sans text-xs font-medium text-[var(--signal)] ring-1 ring-[var(--signal)]/30"
                        : "grid grid-cols-[6.5rem_1fr_3rem] items-center gap-3 rounded-sm px-2 py-1.5 font-sans text-xs text-[var(--ink-muted)] transition-colors hover:bg-[var(--paper)] hover:text-[var(--ink)]"
                    }
                  >
                    <span className="truncate font-mono text-[11px] uppercase tracking-[0.06em]">
                      {formatDate(d.discovery_date)}
                    </span>
                    <div className="h-2 bg-[var(--rule)]/40">
                      <div
                        className={isSelected ? "h-2 bg-[var(--signal)]" : "h-2 bg-[var(--ink)]/70"}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-right font-mono tabular-nums">
                      {d.repositories_discovered}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--rule)] pb-3">
            <h3 className="font-serif text-2xl">
              {selected ? formatDate(selected) : "Select a date"}
            </h3>
            {dayRepos.length > 0 ? (
              <p className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                {dayRepos.length} repos · ★ {formatNumber(selectedTotalStars)} total
              </p>
            ) : null}
          </div>
          {dayRepos.length === 0 ? (
            <EmptyState message="No repositories for this date." />
          ) : (
            <div>
              {dayRepos.map((repo) => (
                <RepoCard key={repo.repository_id} repo={repo} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
