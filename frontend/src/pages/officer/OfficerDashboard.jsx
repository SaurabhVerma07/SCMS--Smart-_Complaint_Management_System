import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ClipboardList,
  UserCheck,
  Wrench,
  CheckCircle2,
  Search,
  Eye,
} from 'lucide-react';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import PriorityBadge from '../../components/PriorityBadge';
import Pagination from '../../components/Pagination';
import Spinner from '../../components/Spinner';
import {
  fetchOfficerStats,
  fetchOfficerComplaints,
} from '../../services/officerService';
import { getErrorMessage } from '../../services/api';

const OFFICER_STATUS_OPTIONS = ['Assigned', 'In Progress', 'Resolved', 'Rejected', 'Closed'];

export default function OfficerDashboard() {
  const [stats, setStats] = useState({
    total: 0,
    assigned: 0,
    inProgress: 0,
    resolved: 0,
  });
  const [complaints, setComplaints] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadStats = async () => {
      try {
        const res = await fetchOfficerStats();
        if (active && res.stats) setStats(res.stats);
      } catch (error) {
        toast.error(getErrorMessage(error, 'Failed to load officer stats.'));
      }
    };
    loadStats();
    return () => {
      active = false;
    };
  }, []);

  const loadComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchOfficerComplaints({
        page,
        limit: 8,
        ...(statusFilter ? { status: statusFilter } : {}),
        ...(priorityFilter ? { priority: priorityFilter } : {}),
        ...(search.trim() ? { search: search.trim() } : {}),
      });
      setComplaints(res.complaints || []);
      if (res.pagination) setPagination(res.pagination);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load assigned complaints.'));
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, priorityFilter, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadComplaints();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadComplaints]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Officer Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">
          Review complaints assigned to you and post progress updates with remarks.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Assigned"
          value={stats.total}
          icon={ClipboardList}
          accent="indigo"
        />
        <StatCard
          title="Newly Assigned"
          value={stats.assigned}
          icon={UserCheck}
          accent="sky"
        />
        <StatCard
          title="In Progress"
          value={stats.inProgress}
          icon={Wrench}
          accent="amber"
        />
        <StatCard
          title="Resolved"
          value={stats.resolved}
          icon={CheckCircle2}
          accent="emerald"
        />
      </div>

      {/* Assigned Complaints Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center">
          <h2 className="text-base font-semibold text-slate-900">Assigned Complaints</h2>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search ID, title, location..."
                className="w-full rounded-lg border border-slate-300 py-1.5 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none sm:w-56"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
            >
              <option value="">All Statuses</option>
              {OFFICER_STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => {
                setPriorityFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
            >
              <option value="">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
        </div>

        {loading ? (
          <Spinner label="Loading assigned complaints..." />
        ) : complaints.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No assigned complaints found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Complaint ID</th>
                  <th className="px-4 py-3">Title &amp; Location</th>
                  <th className="px-4 py-3">Citizen</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {complaints.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-semibold text-indigo-600">
                      {c.complaintId}
                    </td>
                    <td className="max-w-xs px-4 py-3">
                      <p className="truncate font-medium text-slate-900">{c.title}</p>
                      <p className="truncate text-xs text-slate-500">{c.location}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-700">
                      <p className="font-medium">{c.citizen?.name}</p>
                      <p className="text-slate-500">{c.citizen?.phone || c.citizen?.email}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                      {c.category?.name}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <PriorityBadge priority={c.priority} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <Link
                        to={`/officer/complaints/${c._id}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Inspect &amp; Update
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          page={pagination.page}
          pages={pagination.pages}
          total={pagination.total}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
