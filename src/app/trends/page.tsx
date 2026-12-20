import { SectionRule } from "@/components/repo-card";
import { PageShell } from "@/components/page-shell";
import { cacheReadModel } from "@/lib/data/cache";
import { formatNumber, getCategories, getCommunityStats, getTopOwners } from "@/lib/queries";
import Link from "next/link";

export default function Page() {
  return (
    <PageShell>
      <TrendsPage />
    </PageShell>
  );
}

async function TrendsPage() {
  "use cache";
  cacheReadModel("stats", "hours");
  const [stats, owners, categories] = await Promise.all([
    getCommunityStats(),
    getTopOwners(25),
    getCategories(),
  ]);

  const maxOwnerCount = Math.max(...owners.map((o) => o.repo_count), 1);
  const activeCategories = categories.filter((c) => c.count > 0);
  const maxCatCount = Math.max(...activeCategories.map((c) => c.count), 1);

  return (
    <div className="space-y-10">
      <SectionRule title="Trends" kicker="Community shape" />
      <p className="max-w-2xl font-sans text-sm text-[var(--ink-muted)]">
        Structural view of what the channel surfaces — click any owner or
        category to explore matching repositories.
      </p>

      <div className="grid gap-px border border-[var(--rule)] bg-[var(--rule)] sm:grid-cols-4">
        {[
          ["Corpus", formatNumber(stats.total_repositories)],
          ["Telegram posts", formatNumber(stats.total_telegram_posts)],
          ["Enriched", formatNumber(stats.repositories_enriched)],
          ["Avg stars", formatNumber(Math.round(stats.avg_stars))],
        ].map(([label, value]) => (
          <div key={label} className="bg-[var(--paper)] px-5 py-6">
            <p className="font-sans text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
              {label}
            </p>
            <p className="mt-2 font-serif text-3xl tabular-nums">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-10 lg:grid-cols-2">
        <section>
          <h3 className="mb-4 border-b border-[var(--rule)] pb-2 font-serif text-xl">
            Most prolific owners
          </h3>
          <ul className="space-y-2.5">
            {owners.map((o) => {
              const pct = Math.max(4, Math.round((o.repo_count / maxOwnerCount) * 100));
              return (
                <li key={o.owner}>
                  <Link
                    href={`/repositories?q=${encodeURIComponent(o.owner)}`}
                    className="group block space-y-1"
                  >
                    <div className="flex items-baseline justify-between gap-3 font-sans text-sm">
                      <span className="font-medium group-hover:text-[var(--signal)]">
                        {o.owner}
                      </span>
                      <span className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                        {o.repo_count} repos · ★ {formatNumber(Number(o.total_stars))}
                      </span>
                    </div>
                    <div className="h-1.5 bg-[var(--rule)]/40">
                      <div
                        className="h-1.5 bg-[var(--ink)]/70 transition-colors group-hover:bg-[var(--signal)]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
        <section>
          <h3 className="mb-4 border-b border-[var(--rule)] pb-2 font-serif text-xl">
            Categories
          </h3>
          <ul className="space-y-2.5">
            {activeCategories.map((c) => {
              const pct = Math.max(4, Math.round((c.count / maxCatCount) * 100));
              return (
                <li key={c.slug}>
                  <Link
                    href={`/repositories?category=${encodeURIComponent(c.slug)}`}
                    className="group block space-y-1"
                  >
                    <div className="flex items-baseline justify-between gap-3 font-sans text-sm">
                      <span className="font-medium group-hover:text-[var(--signal)]">
                        {c.name}
                      </span>
                      <span className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                        {formatNumber(c.count)}
                      </span>
                    </div>
                    <div className="h-1.5 bg-[var(--rule)]/40">
                      <div
                        className="h-1.5 bg-[var(--ink)]/70 transition-colors group-hover:bg-[var(--signal)]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
          {activeCategories.length === 0 ? (
            <p className="font-sans text-sm text-[var(--ink-muted)]">
              Run <code className="font-mono text-xs">radar-pipeline classify</code> after
              enrichment.
            </p>
          ) : null}
        </section>
      </div>
    </div>
  );
}
