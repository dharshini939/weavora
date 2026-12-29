import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Award,
  BookOpen,
  Calendar,
  Clock,
  Heart,
  Mail,
  MapPin,
  MessageSquare,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { api } from '../api';
import type { DirectoryUserRecord, UsersDashboardData, UsersPeriodPoint } from '../types';
import { Avatar } from './Avatar';

type Granularity = 'daily' | 'weekly' | 'monthly';
type UserFilter = 'all' | 'new' | 'active' | 'interactive' | 'admin';

function formatDateTime(iso: string) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function TrendBarChart({ data, title }: { data: UsersPeriodPoint[]; title: string }) {
  const maxVal = Math.max(
    1,
    ...data.flatMap((d) => [d.registrations, d.activeUsers, d.interactions])
  );
  const svgW = 640;
  const svgH = 230;
  const padL = 36;
  const padR = 16;
  const padT = 22;
  const padB = 38;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const groupW = plotW / Math.max(1, data.length);
  const barW = Math.min(18, Math.max(8, (groupW - 14) / 3));

  const yTicks = [0, Math.ceil(maxVal / 2), maxVal];

  return (
    <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-sm">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-2xl font-bold">{title}</h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Computed directly from SQLite registration & activity records
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#9E1B24]" />
            Registrations
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#D49B27]" />
            Active Users
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#1E3A6E]" />
            Interactions
          </span>
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg viewBox={`0 0 ${svgW} ${svgH}`} className="h-56 w-full min-w-[440px]" role="img" aria-label={title}>
          {yTicks.map((tick) => {
            const y = padT + plotH - (tick / maxVal) * plotH;
            return (
              <g key={tick}>
                <line
                  x1={padL}
                  y1={y}
                  x2={svgW - padR}
                  y2={y}
                  stroke="currentColor"
                  strokeOpacity="0.1"
                  strokeDasharray="3 3"
                />
                <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="10" fill="currentColor" fillOpacity="0.6">
                  {tick}
                </text>
              </g>
            );
          })}

          {data.map((pt, idx) => {
            const cx = padL + idx * groupW + groupW / 2;
            const totalBarsW = barW * 3 + 6;
            const startX = cx - totalBarsW / 2;

            const hReg = (pt.registrations / maxVal) * plotH;
            const hAct = (pt.activeUsers / maxVal) * plotH;
            const hInt = (pt.interactions / maxVal) * plotH;

            return (
              <g key={pt.label}>
                <rect
                  x={startX}
                  y={padT + plotH - hReg}
                  width={barW}
                  height={Math.max(2, hReg)}
                  rx="3"
                  fill="#9E1B24"
                >
                  <title>{`${pt.label}: ${pt.registrations} registrations`}</title>
                </rect>
                <rect
                  x={startX + barW + 3}
                  y={padT + plotH - hAct}
                  width={barW}
                  height={Math.max(2, hAct)}
                  rx="3"
                  fill="#D49B27"
                >
                  <title>{`${pt.label}: ${pt.activeUsers} active users`}</title>
                </rect>
                <rect
                  x={startX + (barW + 3) * 2}
                  y={padT + plotH - hInt}
                  width={barW}
                  height={Math.max(2, hInt)}
                  rx="3"
                  fill="#1E3A6E"
                >
                  <title>{`${pt.label}: ${pt.interactions} interactions`}</title>
                </rect>

                {pt.registrations + pt.activeUsers + pt.interactions > 0 && (
                  <text
                    x={cx}
                    y={Math.min(padT + plotH - hReg, padT + plotH - hAct, padT + plotH - hInt) - 5}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="600"
                    fill="currentColor"
                    fillOpacity="0.75"
                  >
                    {pt.registrations}/{pt.activeUsers}/{pt.interactions}
                  </text>
                )}

                <text
                  x={cx}
                  y={svgH - 12}
                  textAnchor="middle"
                  fontSize="10"
                  fill="currentColor"
                  fillOpacity="0.72"
                >
                  {pt.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

function EngagementRingChart({
  total,
  activeWeekly,
  interactive,
  newWeekly,
}: {
  total: number;
  activeWeekly: number;
  interactive: number;
  newWeekly: number;
}) {
  const safeTotal = Math.max(1, total);
  const activePct = Math.round((activeWeekly / safeTotal) * 100);
  const interactivePct = Math.round((interactive / safeTotal) * 100);
  const newPct = Math.round((newWeekly / safeTotal) * 100);

  const radius = 50;
  const circ = 2 * Math.PI * radius;

  return (
    <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-sm">
      <h3 className="font-display text-2xl font-bold">Engagement Breakdown</h3>
      <p className="text-xs text-[var(--text-secondary)]">Real-time share of total registered users</p>

      <div className="mt-4 flex flex-col items-center gap-5 sm:flex-row">
        <div className="relative h-36 w-36 shrink-0">
          <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
            <circle cx="70" cy="70" r={radius} fill="none" stroke="currentColor" strokeOpacity="0.08" strokeWidth="14" />
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke="#D49B27"
              strokeWidth="14"
              strokeDasharray={`${(activePct / 100) * circ} ${circ}`}
              strokeLinecap="round"
            />
            <circle
              cx="70"
              cy="70"
              r={33}
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.08"
              strokeWidth="10"
            />
            <circle
              cx="70"
              cy="70"
              r={33}
              fill="none"
              stroke="#9E1B24"
              strokeWidth="10"
              strokeDasharray={`${(interactivePct / 100) * (2 * Math.PI * 33)} ${2 * Math.PI * 33}`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-display text-2xl font-bold leading-none">{total}</span>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Users
            </span>
          </div>
        </div>

        <div className="w-full space-y-3 text-xs">
          <div>
            <div className="mb-1 flex justify-between font-semibold">
              <span className="text-[#B87D14] dark:text-[#E5B24C]">Active (7d): {activeWeekly}</span>
              <span>{activePct}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
              <div className="h-full rounded-full bg-[#D49B27]" style={{ width: `${activePct}%` }} />
            </div>
          </div>

          <div>
            <div className="mb-1 flex justify-between font-semibold">
              <span className="text-[var(--accent-crimson)]">Interactive Users: {interactive}</span>
              <span>{interactivePct}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
              <div className="h-full rounded-full bg-[var(--accent-crimson)]" style={{ width: `${interactivePct}%` }} />
            </div>
          </div>

          <div>
            <div className="mb-1 flex justify-between font-semibold">
              <span className="text-[var(--accent-indigo)]">New Signups (7d): {newWeekly}</span>
              <span>{newPct}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
              <div className="h-full rounded-full bg-[var(--accent-indigo)]" style={{ width: `${newPct}%` }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function UsersDashboardView({ refreshSignal = 0 }: { refreshSignal?: number }) {
  const [data, setData] = useState<UsersDashboardData | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<UserFilter>('all');
  const [granularity, setGranularity] = useState<Granularity>('daily');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<DirectoryUserRecord | null>(null);

  const fetchDashboard = useCallback(
    async (silent = false) => {
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);
      try {
        const res = await api.getUsersDashboard({ q: search, filter });
        setData(res);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load Users Dashboard');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [search, filter]
  );

  // Re-fetch when search, filter, or registration/activity signal changes
  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetchDashboard(Boolean(data));
    }, 150);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, filter, refreshSignal]);

  // Auto-refresh every 15 seconds while viewing the Users Dashboard
  useEffect(() => {
    const interval = window.setInterval(() => {
      fetchDashboard(true);
    }, 15_000);
    return () => window.clearInterval(interval);
  }, [fetchDashboard]);

  const seriesData =
    !data
      ? []
      : granularity === 'daily'
        ? data.dailyStats
        : granularity === 'weekly'
          ? data.weeklyStats
          : data.monthlyStats;

  const seriesTitle =
    granularity === 'daily'
      ? 'Daily User Activity (Last 7 Days)'
      : granularity === 'weekly'
        ? 'Weekly User Statistics (Last 4 Weeks)'
        : 'Monthly User Growth (Last 6 Months)';

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono-meta text-xs uppercase tracking-widest text-[var(--accent-crimson)]">
              <Users className="h-3.5 w-3.5 text-[var(--accent-zari)]" />
              Live Database User Telemetry
            </span>
            <h1 className="font-display mt-1 text-3xl font-bold sm:text-4xl">Weavora Users Dashboard</h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              See everyone using Weavora—real registered users, exact registration timestamps, active & interactive metrics, and daily/weekly/monthly analytics.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {data?.generatedAt && (
              <span className="hidden font-mono-meta text-[11px] text-[var(--text-secondary)] sm:inline">
                Synced {new Date(data.generatedAt).toLocaleTimeString()}
              </span>
            )}
            <button
              type="button"
              onClick={() => fetchDashboard(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-xs font-semibold transition hover:border-[var(--accent-crimson)]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh Live Data
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        {data && (
          <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)]">
                <Users className="h-4 w-4 text-[var(--accent-crimson)]" />
                Total Registered Users
              </div>
              <div className="font-display mt-1.5 text-3xl font-bold text-[var(--accent-crimson)]">
                {data.summary.totalUsers}
              </div>
              <div className="mt-0.5 text-[11px] text-[var(--text-secondary)]">All accounts in database</div>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)]">
                <UserPlus className="h-4 w-4 text-[var(--accent-indigo)]" />
                New Users
              </div>
              <div className="font-display mt-1.5 text-3xl font-bold text-[var(--accent-indigo)]">
                {data.summary.newUsersWeekly}
              </div>
              <div className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                {data.summary.newUsersToday} today • {data.summary.newUsersMonthly} this month
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)]">
                <Activity className="h-4 w-4 text-[#C78B1B]" />
                Active Users
              </div>
              <div className="font-display mt-1.5 text-3xl font-bold text-[#B87D14] dark:text-[#E5B24C]">
                {data.summary.activeUsersWeekly}
              </div>
              <div className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                Daily: {data.summary.activeUsersDaily} • Monthly: {data.summary.activeUsersMonthly}
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)]">
                <Sparkles className="h-4 w-4 text-emerald-600" />
                Interactive Users
              </div>
              <div className="font-display mt-1.5 text-3xl font-bold text-emerald-700 dark:text-emerald-400">
                {data.summary.interactiveUsersCount}
              </div>
              <div className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                {data.summary.totalInteractions} total actions recorded
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)]">
                <TrendingUp className="h-4 w-4 text-[var(--accent-crimson)]" />
                Daily / Weekly / Monthly
              </div>
              <div className="mt-2 space-y-0.5 font-mono-meta text-xs">
                <div className="flex justify-between">
                  <span className="text-[var(--text-secondary)]">Daily Active:</span>
                  <strong>{data.summary.activeUsersDaily}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-secondary)]">Weekly Active:</span>
                  <strong>{data.summary.activeUsersWeekly}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-secondary)]">Monthly Active:</span>
                  <strong>{data.summary.activeUsersMonthly}</strong>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {error && (
        <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      {loading && !data ? (
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-10 text-center text-sm text-[var(--text-secondary)]">
          Loading real-time user analytics from database...
        </div>
      ) : (
        data && (
          <>
            {/* Analytics Controls + Charts */}
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-bold">User Analytics & Growth Graphs</h2>
                <div className="inline-flex rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1">
                  {(['daily', 'weekly', 'monthly'] as Granularity[]).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGranularity(g)}
                      className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                        granularity === g
                          ? 'bg-[var(--accent-crimson)] text-white shadow-sm'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <TrendBarChart data={seriesData} title={seriesTitle} />
                </div>
                <div className="lg:col-span-5">
                  <EngagementRingChart
                    total={data.summary.totalUsers}
                    activeWeekly={data.summary.activeUsersWeekly}
                    interactive={data.summary.interactiveUsersCount}
                    newWeekly={data.summary.newUsersWeekly}
                  />
                </div>
              </div>

              {/* Region & Craft Affinity Breakdown */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-sm">
                  <h3 className="font-display text-xl font-bold">Preferred Region Distribution</h3>
                  <div className="mt-3 space-y-2.5 text-xs">
                    {data.regionBreakdown.map((item) => {
                      const pct = Math.round((item.count / Math.max(1, data.summary.totalUsers)) * 100);
                      return (
                        <div key={item.label}>
                          <div className="mb-1 flex justify-between font-medium">
                            <span>{item.label}</span>
                            <span className="font-mono-meta">
                              {item.count} ({pct}%)
                            </span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                            <div className="h-full rounded-full bg-[var(--accent-crimson)]" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-sm">
                  <h3 className="font-display text-xl font-bold">Preferred Craft Affinity</h3>
                  <div className="mt-3 space-y-2.5 text-xs">
                    {data.craftBreakdown.map((item) => {
                      const pct = Math.round((item.count / Math.max(1, data.summary.totalUsers)) * 100);
                      return (
                        <div key={item.label}>
                          <div className="mb-1 flex justify-between font-medium">
                            <span>{item.label}</span>
                            <span className="font-mono-meta">
                              {item.count} ({pct}%)
                            </span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                            <div className="h-full rounded-full bg-[var(--accent-indigo)]" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>

            {/* Recently Registered Users Strip */}
            <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-sm">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display flex items-center gap-2 text-2xl font-bold">
                  <UserPlus className="h-5 w-5 text-[var(--accent-crimson)]" />
                  Recently Registered Users
                </h2>
                <span className="text-xs text-[var(--text-secondary)]">
                  Newest signups ordered by registration timestamp
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {data.recentUsers.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => setSelectedUser(u)}
                    className="flex items-start gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 text-left transition hover:border-[var(--accent-crimson)]"
                  >
                    <Avatar name={u.name} hue={u.avatarHue} size="md" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="truncate text-sm font-bold">{u.name}</span>
                        {u.isNew && (
                          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                            New
                          </span>
                        )}
                      </div>
                      <div className="truncate text-xs text-[var(--text-secondary)]">{u.email}</div>
                      <div className="mt-1 flex items-center gap-1 font-mono-meta text-[11px] text-[var(--text-secondary)]">
                        <Clock className="h-3 w-3 text-[var(--accent-zari)]" />
                        {formatDateTime(u.createdAt)}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Searchable Full User Directory */}
            <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-sm">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-display text-2xl font-bold">Registered Users & Profiles ({data.users.length})</h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Search by name, email, city, state, craft, or filter by activity state.
                  </p>
                </div>

                <div className="relative w-full sm:w-80">
                  <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search user name, email, city..."
                    aria-label="Search registered users"
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-2 pl-10 pr-3.5 text-sm outline-none focus:border-[var(--accent-crimson)]"
                  />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {(
                  [
                    { id: 'all', label: `All Users (${data.summary.totalUsers})` },
                    { id: 'new', label: `New (7d) (${data.summary.newUsersWeekly})` },
                    { id: 'active', label: `Active (7d) (${data.summary.activeUsersWeekly})` },
                    { id: 'interactive', label: `Interactive (${data.summary.interactiveUsersCount})` },
                    { id: 'admin', label: 'Admins' },
                  ] as Array<{ id: UserFilter; label: string }>
                ).map((pill) => (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setFilter(pill.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      filter === pill.id
                        ? 'bg-[var(--accent-crimson)] text-white shadow-sm'
                        : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>

              {data.users.length === 0 ? (
                <div className="mt-5 rounded-xl border border-dashed border-[var(--border-hairline)] p-8 text-center text-xs text-[var(--text-secondary)]">
                  No users matched your search or filter.
                </div>
              ) : (
                <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                  {data.users.map((u) => (
                    <article
                      key={u.id}
                      onClick={() => setSelectedUser(u)}
                      className="cursor-pointer rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 transition hover:border-[var(--accent-crimson)] hover:shadow-sm"
                    >
                      <div className="flex items-start gap-3.5">
                        <Avatar name={u.name} hue={u.avatarHue} size="md" />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="truncate text-base font-bold">{u.name}</h3>
                            <div className="flex flex-wrap gap-1">
                              {u.role === 'admin' && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:text-amber-300">
                                  <ShieldCheck className="h-3 w-3" />
                                  Admin
                                </span>
                              )}
                              {u.isActive && (
                                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                                  Active
                                </span>
                              )}
                              {u.isInteractive && (
                                <span className="rounded-full bg-[var(--accent-indigo)]/15 px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-indigo)]">
                                  Interactive
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-[var(--text-secondary)]">
                            <Mail className="h-3.5 w-3.5 shrink-0 text-[var(--accent-crimson)]" />
                            <span className="truncate">{u.email}</span>
                          </div>

                          <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[var(--text-secondary)]">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3 w-3 text-[var(--accent-zari)]" />
                              {[u.city, u.state].filter(Boolean).join(', ') || 'Location not set'}
                            </span>
                            <span>• {u.preferredRegion}</span>
                            <span>• {u.preferredCraft}</span>
                          </div>

                          {u.bio && (
                            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                              {u.bio}
                            </p>
                          )}

                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-2.5 text-[11px]">
                            <span className="inline-flex items-center gap-1 font-mono-meta text-[var(--text-secondary)]">
                              <Calendar className="h-3 w-3 text-[var(--accent-crimson)]" />
                              Registered: {formatDateTime(u.createdAt)}
                            </span>
                            <div className="flex items-center gap-2.5 font-mono-meta">
                              <span title="Favorites" className="inline-flex items-center gap-1">
                                <Heart className="h-3 w-3 text-[var(--accent-crimson)]" />
                                {u.favoritesCount}
                              </span>
                              <span title="Quizzes" className="inline-flex items-center gap-1">
                                <Award className="h-3 w-3 text-[var(--accent-zari)]" />
                                {u.quizCount}
                              </span>
                              <span title="Resources" className="inline-flex items-center gap-1">
                                <BookOpen className="h-3 w-3 text-[var(--accent-indigo)]" />
                                {u.resourcesCount}
                              </span>
                              <span title="Feedback" className="inline-flex items-center gap-1">
                                <MessageSquare className="h-3 w-3 text-emerald-600" />
                                {u.feedbackCount}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )
      )}

      {/* Detailed Profile Inspector Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setSelectedUser(null)}
              aria-label="Close user profile"
              className="absolute right-4 top-4 rounded-full p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-4">
              <Avatar name={selectedUser.name} hue={selectedUser.avatarHue} size="lg" />
              <div>
                <h2 className="font-display text-3xl font-bold">{selectedUser.name}</h2>
                <p className="text-xs text-[var(--text-secondary)]">{selectedUser.email}</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px]">
                  <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 font-semibold capitalize">
                    {selectedUser.role}
                  </span>
                  {selectedUser.isActive && (
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-semibold text-emerald-700 dark:text-emerald-300">
                      Active User
                    </span>
                  )}
                  {selectedUser.isInteractive && (
                    <span className="rounded-full bg-[var(--accent-indigo)]/15 px-2.5 py-0.5 font-semibold text-[var(--accent-indigo)]">
                      Interactive ({selectedUser.totalInteractions} actions)
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-2.5 rounded-xl bg-[var(--bg-subtle)] p-4 text-xs">
              <div>
                <strong>Location:</strong> {[selectedUser.city, selectedUser.state].filter(Boolean).join(', ') || 'Not specified'}
              </div>
              <div>
                <strong>Preferred Region:</strong> {selectedUser.preferredRegion}
              </div>
              <div>
                <strong>Preferred Craft:</strong> {selectedUser.preferredCraft}
              </div>
              <div>
                <strong>Registered At:</strong> {formatDateTime(selectedUser.createdAt)}
              </div>
              <div>
                <strong>Last Active At:</strong> {formatDateTime(selectedUser.lastActiveAt)}
              </div>
              <div>
                <strong>Bio:</strong> {selectedUser.bio || 'No bio added yet.'}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-4 gap-2 text-center text-xs">
              <div className="rounded-xl border border-[var(--border-hairline)] p-2.5">
                <div className="font-display text-xl font-bold text-[var(--accent-crimson)]">
                  {selectedUser.favoritesCount}
                </div>
                <div className="text-[11px] text-[var(--text-secondary)]">Favorites</div>
              </div>
              <div className="rounded-xl border border-[var(--border-hairline)] p-2.5">
                <div className="font-display text-xl font-bold text-[var(--accent-zari)]">
                  {selectedUser.quizCount}
                </div>
                <div className="text-[11px] text-[var(--text-secondary)]">Quizzes</div>
              </div>
              <div className="rounded-xl border border-[var(--border-hairline)] p-2.5">
                <div className="font-display text-xl font-bold text-[var(--accent-indigo)]">
                  {selectedUser.resourcesCount}
                </div>
                <div className="text-[11px] text-[var(--text-secondary)]">Guides</div>
              </div>
              <div className="rounded-xl border border-[var(--border-hairline)] p-2.5">
                <div className="font-display text-xl font-bold text-emerald-600">{selectedUser.feedbackCount}</div>
                <div className="text-[11px] text-[var(--text-secondary)]">Feedback</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
