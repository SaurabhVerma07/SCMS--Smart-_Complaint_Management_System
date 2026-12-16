import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { X, UserCheck } from 'lucide-react';
import Spinner from './Spinner';
import { fetchAdminOfficers, assignComplaintToOfficer } from '../services/adminService';
import { getErrorMessage } from '../services/api';

export default function AssignOfficerModal({ complaint, onClose, onAssigned }) {
  const [officers, setOfficers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [officerId, setOfficerId] = useState(complaint?.assignedTo?._id || '');
  const [remark, setRemark] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    const loadOfficers = async () => {
      if (!complaint?.department?._id) return;
      setLoading(true);
      try {
        const res = await fetchAdminOfficers({
          department: complaint.department._id,
          isActive: 'true',
        });
        if (active) setOfficers(res.officers || []);
      } catch (error) {
        toast.error(getErrorMessage(error, 'Failed to load department officers.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    loadOfficers();
    return () => {
      active = false;
    };
  }, [complaint]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!officerId) {
      toast.error('Please select an officer.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await assignComplaintToOfficer(complaint._id, {
        officerId,
        remark,
      });
      toast.success(res.message || 'Complaint assigned successfully.');
      onAssigned(res.complaint);
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to assign officer.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Assign Officer</h3>
            <p className="mt-0.5 text-xs text-slate-500">
              {complaint.complaintId} • {complaint.department?.name}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
          <p className="font-medium text-slate-900">{complaint.title}</p>
          <p className="mt-0.5 text-xs text-slate-500">{complaint.location}</p>
        </div>

        {loading ? (
          <Spinner size="sm" label="Loading officers..." />
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Select Active Officer ({complaint.department?.name})
              </label>
              <select
                value={officerId}
                onChange={(e) => setOfficerId(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="">Choose an officer...</option>
                {officers.map((off) => (
                  <option key={off._id} value={off._id}>
                    {off.name} ({off.email})
                  </option>
                ))}
              </select>
              {officers.length === 0 && (
                <p className="mt-1.5 text-xs text-amber-600">
                  No active officers found in this department.
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Assignment Remark (Optional)
              </label>
              <textarea
                rows={3}
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                placeholder="Instructions or priority notes for the officer..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || officers.length === 0}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <UserCheck className="h-4 w-4" />
                {submitting ? 'Assigning...' : 'Confirm Assignment'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
