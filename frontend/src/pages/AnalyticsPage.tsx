import React, { useMemo } from 'react';
import {
  TrendingUp,
  Users,
  CheckCircle,
  XCircle,
  Clock,
  Target,
  RefreshCw,
  BarChart3,
} from 'lucide-react';
import { useAnalytics } from '../hooks/useAnalytics';
import { PageHeader } from '../components/layout/Sidebar';
import { Button, Card, Spinner } from '../components/ui';
import { useAuthStore } from '../store/authStore';
import { cn } from '../utils';

// ── tiny palette ────────────────────────────────────────────────────────────
const STATUS_COLORS: Record<string, string> = {
  New: '#3b82f6',
  Contacted: '#f59e0b',
  Qualified: '#10b981',
  Lost: '#ef4444',
};

const SOURCE_COLORS: Record<string, string> = {
  Website: '#8b5cf6',
  Instagram: '#ec4899',
  Referral: '#14b8a6',
};

// ── Bar chart (monthly trend) ────────────────────────────────────────────────
interface BarChartProps {
  data: { label: string; count: number }[];
  color?: string;
}

const BarChart: React.FC<BarChartProps> = ({ data, color = '#6366f1' }) => {
  const max = Math.max(...data.map((d) => d.count), 1);
  const W = 640;
  const H = 200;
  const PAD = { top: 20, right: 16, bottom: 48, left: 36 };
  const chartW = W - PAD.left - PAD.right;
  const chartH = H - PAD.top - PAD.bottom;
  const barW = Math.floor(chartW / data.length) - 8;

  // y-axis ticks
  const ticks = [0, Math.ceil(max / 2), max];

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full h-auto"
      aria-label="Monthly trend bar chart"
    >
      {/* grid lines */}
      {ticks.map((t) => {
        const y = PAD.top + chartH - (t / max) * chartH;
        return (
          <g key={t}>
            <line
              x1={PAD.left}
              y1={y}
              x2={W - PAD.right}
              y2={y}
              stroke="#e2e8f0"
              strokeWidth={1}
              strokeDasharray="4 3"
            />
            <text
              x={PAD.left - 6}
              y={y + 4}
              textAnchor="end"
              fontSize={10}
              fill="#94a3b8"
            >
              {t}
            </text>
          </g>
        );
      })}

      {/* bars */}
      {data.map((d, i) => {
        const x =
          PAD.left +
          i * (chartW / data.length) +
          (chartW / data.length - barW) / 2;
        const barH = Math.max((d.count / max) * chartH, d.count > 0 ? 4 : 0);
        const y = PAD.top + chartH - barH;
        const shortLabel = d.label.split(' ')[0] ?? d.label; // e.g. "Jan"

        return (
          <g key={i}>
            <rect
              x={x}
              y={y}
              width={barW}
              height={barH}
              rx={4}
              fill={color}
              opacity={0.85}
            />
            {d.count > 0 && (
              <text
                x={x + barW / 2}
                y={y - 5}
                textAnchor="middle"
                fontSize={10}
                fontWeight={600}
                fill={color}
              >
                {d.count}
              </text>
            )}
            <text
              x={x + barW / 2}
              y={H - 10}
              textAnchor="middle"
              fontSize={10}
              fill="#64748b"
            >
              {shortLabel}
            </text>
          </g>
        );
      })}

      {/* x-axis line */}
      <line
        x1={PAD.left}
        y1={PAD.top + chartH}
        x2={W - PAD.right}
        y2={PAD.top + chartH}
        stroke="#e2e8f0"
        strokeWidth={1}
      />
    </svg>
  );
};

// ── Donut chart ──────────────────────────────────────────────────────────────
interface DonutSlice {
  label: string;
  count: number;
  color: string;
}

interface DonutChartProps {
  slices: DonutSlice[];
  total: number;
}

const DonutChart: React.FC<DonutChartProps> = ({ slices, total }) => {
  const CX = 90;
  const CY = 90;
  const R = 70;
  const INNER = 44;

  const paths = useMemo(() => {
    if (total === 0) return [];
    let angle = -90; // start at top
    return slices.map((s) => {
      const pct = s.count / total;
      const deg = pct * 360;
      const startRad = (angle * Math.PI) / 180;
      const endRad = ((angle + deg) * Math.PI) / 180;
      const x1 = CX + R * Math.cos(startRad);
      const y1 = CY + R * Math.sin(startRad);
      const x2 = CX + R * Math.cos(endRad);
      const y2 = CY + R * Math.sin(endRad);
      const xi1 = CX + INNER * Math.cos(startRad);
      const yi1 = CY + INNER * Math.sin(startRad);
      const xi2 = CX + INNER * Math.cos(endRad);
      const yi2 = CY + INNER * Math.sin(endRad);
      const large = deg > 180 ? 1 : 0;
      const d = [
        `M ${x1} ${y1}`,
        `A ${R} ${R} 0 ${large} 1 ${x2} ${y2}`,
        `L ${xi2} ${yi2}`,
        `A ${INNER} ${INNER} 0 ${large} 0 ${xi1} ${yi1}`,
        'Z',
      ].join(' ');
      angle += deg;
      return { ...s, d, pct };
    });
  }, [slices, total]);

  return (
    <div className="flex items-center gap-6 flex-wrap">
      <svg viewBox="0 0 180 180" className="w-40 h-40 flex-shrink-0" aria-label="Donut chart">
        {total === 0 ? (
          <circle cx={CX} cy={CY} r={R} fill="none" stroke="#e2e8f0" strokeWidth={R - INNER} />
        ) : (
          paths.map((p, i) => (
            <path key={i} d={p.d} fill={p.color} opacity={0.9} />
          ))
        )}
        <text x={CX} y={CY - 6} textAnchor="middle" fontSize={22} fontWeight={700} fill="#0f172a">
          {total}
        </text>
        <text x={CX} y={CY + 12} textAnchor="middle" fontSize={10} fill="#64748b">
          total
        </text>
      </svg>

      {/* Legend */}
      <ul className="space-y-2 flex-1 min-w-0">
        {slices.map((s) => (
          <li key={s.label} className="flex items-center gap-2 text-sm">
            <span
              className="w-3 h-3 rounded-full flex-shrink-0"
              style={{ background: s.color }}
            />
            <span className="text-surface-700 font-medium flex-1">{s.label}</span>
            <span className="text-surface-500 tabular-nums">{s.count}</span>
            <span className="text-surface-400 tabular-nums text-xs w-10 text-right">
              {total > 0 ? `${Math.round((s.count / total) * 100)}%` : '—'}
            </span>
          </li>
        ))}
        {slices.length === 0 && (
          <li className="text-sm text-surface-400 italic">No data yet</li>
        )}
      </ul>
    </div>
  );
};

// ── Stat card ────────────────────────────────────────────────────────────────
interface KpiCardProps {
  label: string;
  value: number | string;
  sub?: string;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
  highlight?: boolean;
}

const KpiCard: React.FC<KpiCardProps> = ({
  label,
  value,
  sub,
  icon,
  iconBg,
  iconColor,
  highlight,
}) => (
  <Card
    className={cn(
      'p-5 animate-slide-up',
      highlight && 'ring-2 ring-brand-200 bg-brand-50/30'
    )}
  >
    <div className="flex items-start justify-between mb-3">
      <div
        className={cn(
          'w-10 h-10 rounded-xl flex items-center justify-center',
          iconBg
        )}
      >
        <span className={iconColor}>{icon}</span>
      </div>
      {highlight && (
        <span className="text-xs font-semibold text-brand-600 bg-brand-100 px-2 py-0.5 rounded-full">
          Key metric
        </span>
      )}
    </div>
    <p className="text-2xl font-display font-700 text-surface-900 leading-none mb-1">
      {value}
    </p>
    <p className="text-sm text-surface-500">{label}</p>
    {sub && <p className="text-xs text-surface-400 mt-1">{sub}</p>}
  </Card>
);

// ── Page ─────────────────────────────────────────────────────────────────────
const AnalyticsPage: React.FC = () => {
  const { user } = useAuthStore();
  const { data, isLoading, refetch, isRefetching } = useAnalytics();

  const analytics = data?.data;

  const statusSlices: DonutSlice[] = (analytics?.statusBreakdown ?? []).map((s) => ({
    label: s._id,
    count: s.count,
    color: STATUS_COLORS[s._id] ?? '#94a3b8',
  }));

  const sourceSlices: DonutSlice[] = (analytics?.sourceBreakdown ?? []).map((s) => ({
    label: s._id,
    count: s.count,
    color: SOURCE_COLORS[s._id] ?? '#94a3b8',
  }));

  const monthlyData = analytics?.monthlyTrend ?? [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Analytics"
        subtitle={
          user?.role === 'admin'
            ? 'Pipeline overview across all users'
            : 'Your personal pipeline overview'
        }
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Analytics' },
        ]}
        action={
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void refetch()}
            isLoading={isRefetching}
            leftIcon={<RefreshCw className="w-4 h-4" />}
          >
            Refresh
          </Button>
        }
      />

      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <KpiCard
          label="Total Leads"
          value={analytics?.totals.total ?? 0}
          icon={<Users className="w-5 h-5" />}
          iconBg="bg-brand-50"
          iconColor="text-brand-600"
        />
        <KpiCard
          label="New"
          value={analytics?.totals.newLeads ?? 0}
          icon={<Clock className="w-5 h-5" />}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
        />
        <KpiCard
          label="Qualified"
          value={analytics?.totals.qualified ?? 0}
          icon={<CheckCircle className="w-5 h-5" />}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
        />
        <KpiCard
          label="Lost"
          value={analytics?.totals.lost ?? 0}
          icon={<XCircle className="w-5 h-5" />}
          iconBg="bg-red-50"
          iconColor="text-red-500"
        />
        <KpiCard
          label="Conversion Rate"
          value={`${analytics?.totals.conversionRate ?? 0}%`}
          sub="New → Qualified"
          icon={<Target className="w-5 h-5" />}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
          highlight
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Status donut */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-5">
            <BarChart3 className="w-4 h-4 text-surface-500" />
            <h3 className="text-sm font-semibold text-surface-800">
              Leads by Status
            </h3>
          </div>
          <DonutChart
            slices={statusSlices}
            total={analytics?.totals.total ?? 0}
          />
        </Card>

        {/* Source donut */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp className="w-4 h-4 text-surface-500" />
            <h3 className="text-sm font-semibold text-surface-800">
              Leads by Source
            </h3>
          </div>
          <DonutChart
            slices={sourceSlices}
            total={analytics?.totals.total ?? 0}
          />
        </Card>
      </div>

      {/* Monthly trend bar chart */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-surface-500" />
            <h3 className="text-sm font-semibold text-surface-800">
              Monthly Lead Trend
            </h3>
          </div>
          <span className="text-xs text-surface-400">Last 6 months</span>
        </div>

        {monthlyData.length === 0 ? (
          <div className="flex items-center justify-center h-40 text-sm text-surface-400">
            No data available
          </div>
        ) : (
          <BarChart data={monthlyData} color="#6366f1" />
        )}
      </Card>

      {/* Summary table */}
      {analytics && analytics.totals.total > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          {/* Status table */}
          <Card className="overflow-hidden">
            <div className="px-5 py-4 border-b border-surface-100">
              <h3 className="text-sm font-semibold text-surface-800">
                Status Breakdown
              </h3>
            </div>
            <table className="w-full">
              <thead>
                <tr className="bg-surface-50 border-b border-surface-100">
                  <th className="px-5 py-2.5 text-left text-xs font-semibold text-surface-500 uppercase tracking-wider">Status</th>
                  <th className="px-5 py-2.5 text-right text-xs font-semibold text-surface-500 uppercase tracking-wider">Count</th>
                  <th className="px-5 py-2.5 text-right text-xs font-semibold text-surface-500 uppercase tracking-wider">Share</th>
                </tr>
              </thead>
              <tbody>
                {statusSlices.map((s) => (
                  <tr
                    key={s.label}
                    className="border-b border-surface-50 last:border-0 hover:bg-surface-50"
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ background: s.color }}
                        />
                        <span className="text-sm text-surface-700">{s.label}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-right text-sm font-semibold text-surface-900 tabular-nums">
                      {s.count}
                    </td>
                    <td className="px-5 py-3 text-right text-sm text-surface-500 tabular-nums">
                      {Math.round((s.count / analytics.totals.total) * 100)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          {/* Source table */}
          <Card className="overflow-hidden">
            <div className="px-5 py-4 border-b border-surface-100">
              <h3 className="text-sm font-semibold text-surface-800">
                Source Breakdown
              </h3>
            </div>
            <table className="w-full">
              <thead>
                <tr className="bg-surface-50 border-b border-surface-100">
                  <th className="px-5 py-2.5 text-left text-xs font-semibold text-surface-500 uppercase tracking-wider">Source</th>
                  <th className="px-5 py-2.5 text-right text-xs font-semibold text-surface-500 uppercase tracking-wider">Count</th>
                  <th className="px-5 py-2.5 text-right text-xs font-semibold text-surface-500 uppercase tracking-wider">Share</th>
                </tr>
              </thead>
              <tbody>
                {sourceSlices.map((s) => (
                  <tr
                    key={s.label}
                    className="border-b border-surface-50 last:border-0 hover:bg-surface-50"
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ background: s.color }}
                        />
                        <span className="text-sm text-surface-700">{s.label}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-right text-sm font-semibold text-surface-900 tabular-nums">
                      {s.count}
                    </td>
                    <td className="px-5 py-3 text-right text-sm text-surface-500 tabular-nums">
                      {Math.round((s.count / analytics.totals.total) * 100)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      )}
    </div>
  );
};

export default AnalyticsPage;
