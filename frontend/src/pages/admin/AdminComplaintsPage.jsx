import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search, UserPlus, Eye, RotateCcw } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import PriorityBadge from '../../components/PriorityBadge';
import Pagination from '../../components/Pagination';
import Spinner from '../../components/Spinner';
import AssignOfficerModal from '../../components/AssignOfficerModal';
import {
  fetchAdminComplaints,
  fetchAdminDepartments,
  fetchAdminCategories,
} from '../../services/adminService';
import { getErrorMessage } from '../../services/api';

const STATUS_OPTIONS = ['Pending', 'Assigned', 'In Progress', 'Resolved', 'Rejected', 'Closed'];

export default function AdminComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [selectedForAssign, setSelectedForAssign] = useState(null);

  const [filters, setFilters] = useState({
    search: '',
    status: '',
    department: '',
    category: '',
    priority: '',
    startDate: '',
    endDate: '',
  });
  const [page, setPage] = useState(1);

  useEffect(() => {
    let active = true;
    const loadMeta = async () => {
      try {
        const [deptRes, catRes] = await Promise.all([
          fetchAdminDepartments(),
          fetchAdminCategories(),
        ]);
        if (active) {
          setDepartments(deptRes.departments || []);
          setCategories(catRes.categories || []);
        }
      } catch (error) {
        toast.error(getErrorMessage(error, 'Failed to load filter options.'));
      }
    };
    loadMeta();
    return () => {
      active = false;
    };
  }, []);

  const loadComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      Object.entries(filters).forEach(([key, val]) => {
        if (val && val.trim()) params[key] = val.trim();
      });
      const res = await fetchAdminComplaints(params);
      setComplaints(res.complaints || []);
      if (res.pagination) setPagination(res.pagination);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load complaints.'));
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadComplaints();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadComplaints]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'department' ? { category: '' } : {}),
    }));
    setPage(1);
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      status: '',
      department: '',
      category: '',
      priority: '',
      startDate: '',
      endDate: '',
    });
    setPage(1);
  };

  const visibleCategories = filters.department
    ? categories.filter((c) => c.department?._id === filters.department)
    : categories;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">All Complaints</h1>
        <p className="mt-1 text-sm text-slate-500">
          Filter incoming citizen grievances and assign them to department officers.
        </p>
      </div>

      {/* Filters Panel */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder="Search ID, title, location..."
              className="w-full rounded-lg border border-slate-300 py-1.5 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <select
            name="status"
            value={filters.status}
            onChange={handleFilterChange}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
          >
            <option value="">All Statuses</option>
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <select
            name="department"
            value={filters.department}
            onChange={handleFilterChange}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            name="category"
            value={filters.category}
            onChange={handleFilterChange}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
          >
            <option value="">All Categories</option>
            {visibleCategories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            name="priority"
            value={filters.priority}
            onChange={handleFilterChange}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
          >
            <option value="">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>

          <input
            type="date"
            name="startDate"
            value={filters.startDate}
            onChange={handleFilterChange}
            aria-label="Start Date"
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
          />

          <input
            type="date"
            name="endDate"
            value={filters.endDate}
            onChange={handleFilterChange}
            aria-label="End Date"
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
          />

          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Filters
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <Spinner label="Loading complaints..." />
        ) : complaints.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No complaints match the current filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Complaint</th>
                  <th className="px-4 py-3">Citizen</th>
                  <th className="px-4 py-3">Dept / Category</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Assigned Officer</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {complaints.map((c) => {
                  const canAssign = ['Pending', 'Assigned'].includes(c.status);
                  return (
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
                        <p className="text-slate-500">{c.citizen?.email}</p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                        <p className="font-medium text-slate-800">{c.department?.name}</p>
                        <p>{c.category?.name}</p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <PriorityBadge priority={c.priority} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <StatusBadge status={c.status} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-700">
                        {c.assignedTo ? (
                          <span className="font-medium">{c.assignedTo.name}</span>
                        ) : (
                          <span className="italic text-slate-400">Unassigned</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {canAssign && (
                            <button
                              type="button"
                              onClick={() => setSelectedForAssign(c)}
                              className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                            >
                              <UserPlus className="h-3.5 w-3.5" />
                              {c.assignedTo ? 'Reassign' : 'Assign'}
                            </button>
                          )}
                          <Link
                            to={`/admin/complaints/${c._id}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:text-indigo-600"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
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

      {selectedForAssign && (
        <AssignOfficerModal
          complaint={selectedForAssign}
          onClose={() => setSelectedForAssign(null)}
          onAssigned={(updated) => {
            setComplaints((prev) =>
              prev.map((item) => (item._id === updated._id ? updated : item))
            );
          }}
        />
      )}
    </div>
  );
}
