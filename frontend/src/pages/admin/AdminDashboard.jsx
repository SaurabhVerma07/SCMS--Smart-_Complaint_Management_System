import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  FileText,
  Clock,
  CheckCircle2,
  Users,
  ArrowRight,
  Timer,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
} from 'recharts';
import StatCard from '../../components/StatCard';
import Spinner from '../../components/Spinner';
import { fetchAdminStats } from '../../services/adminService';
import { getErrorMessage } from '../../services/api';

const STATUS_COLORS = {
  Pending: '#f59e0b',
  Assigned: '#0ea5e9',
  'In Progress': '#6366f1',
  Resolved: '#10b981',
  Rejected: '#ef4444',
  Closed: '#64748b',
};

const PRIORITY_COLORS = {
  low: '#64748b',
  medium: '#f59e0b',
  high: '#ef4444',
};

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadStats = async () => {
      try {
        const res = await fetchAdminStats();
        if (active) setStats(res.stats);
      } catch (error) {
        toast.error(getErrorMessage(error, 'Failed to load dashboard statistics.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    loadStats();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <Spinner label="Loading analytics dashboard..." />;
  }

  if (!stats) return null;

  const statusChartData = (stats.byStatus || []).filter((item) => item.count > 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin Analytics Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            System-wide complaint metrics, department distribution, and resolution performance.
          </p>
        </div>
        <Link
          to="/admin/complaints"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
        >
          Manage Complaints
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Complaints"
          value={stats.totalComplaints}
          subtitle={
            stats.averageResolutionHours > 0
              ? `Avg resolution: ${stats.averageResolutionHours} hrs (${stats.averageResolutionDays} days)`
              : 'No resolved complaints yet'
          }
          icon={FileText}
          accent="indigo"
        />
        <StatCard
          title="Pending Review"
          value={stats.pendingCount}
          subtitle={`${stats.assignedCount} assigned • ${stats.inProgressCount} in progress`}
          icon={Clock}
          accent="amber"
        />
        <StatCard
          title="Resolved & Closed"
          value={stats.resolvedCount}
          subtitle="Completed grievances"
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Active Officers"
          value={stats.activeOfficers}
          subtitle="Available department staff"
          icon={Users}
          accent="sky"
        />
      </div>

      {/* Avg resolution banner */}
      <div className="flex items-center gap-3 rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-3 text-sm text-indigo-900">
        <Timer className="h-5 w-5 shrink-0 text-indigo-600" />
        <span>
          Average Resolution Time:{' '}
          <strong className="font-semibold">
            {stats.averageResolutionHours > 0
              ? `${stats.averageResolutionHours} hours (${stats.averageResolutionDays} days)`
              : 'N/A'}
          </strong>
        </span>
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Pie Chart: By Status */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-slate-900">
            Complaints by Status
          </h2>
          <div className="h-72">
            {statusChartData.length === 0 ? (
              <p className="flex h-full items-center justify-center text-sm text-slate-400">
                No complaint data available
              </p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusChartData}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={3}
                  >
                    {statusChartData.map((entry) => (
                      <Cell
                        key={entry.status}
                        fill={STATUS_COLORS[entry.status] || '#6366f1'}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Bar Chart: By Department */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-slate-900">
            Complaints by Department
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.byDepartment || []} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="department" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" name="Complaints" fill="#4f46e5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Line Chart: Monthly Trend */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-slate-900">
            Monthly Trend (Last 6 Months)
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.monthlyTrend || []} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="count"
                  name="Complaints"
                  stroke="#0ea5e9"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bar Chart: By Priority */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-slate-900">
            Complaints by Priority
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.byPriority || []} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" name="Complaints" radius={[6, 6, 0, 0]}>
                  {(stats.byPriority || []).map((entry) => (
                    <Cell
                      key={entry.priority}
                      fill={PRIORITY_COLORS[entry.priority] || '#6366f1'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
