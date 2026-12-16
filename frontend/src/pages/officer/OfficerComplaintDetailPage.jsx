import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, MapPin, Building2, Tag, Calendar, User, CheckCircle } from 'lucide-react';
import Spinner from '../../components/Spinner';
import StatusBadge from '../../components/StatusBadge';
import PriorityBadge from '../../components/PriorityBadge';
import AttachmentGallery from '../../components/AttachmentGallery';
import ComplaintTimeline from '../../components/ComplaintTimeline';
import {
  fetchOfficerComplaintDetail,
  updateOfficerComplaintStatus,
} from '../../services/officerService';
import { getErrorMessage } from '../../services/api';

export default function OfficerComplaintDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState(null);
  const [allowedStatuses, setAllowedStatuses] = useState([]);
  const [nextStatus, setNextStatus] = useState('');
  const [remark, setRemark] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    const loadDetail = async () => {
      try {
        const res = await fetchOfficerComplaintDetail(id);
        if (active) {
          setComplaint(res.complaint);
          const nextOpts = res.allowedNextStatuses || [];
          setAllowedStatuses(nextOpts);
          setNextStatus(nextOpts[0] || '');
        }
      } catch (error) {
        toast.error(getErrorMessage(error, 'Could not load complaint details.'));
        navigate('/officer/dashboard', { replace: true });
      } finally {
        if (active) setLoading(false);
      }
    };
    loadDetail();
    return () => {
      active = false;
    };
  }, [id, navigate]);

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!nextStatus) return;
    if (!remark.trim()) {
      toast.error('Please enter a remark explaining the update.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await updateOfficerComplaintStatus(complaint._id, {
        status: nextStatus,
        remark: remark.trim(),
      });
      setComplaint(res.complaint);
      const nextOpts = res.allowedNextStatuses || [];
      setAllowedStatuses(nextOpts);
      setNextStatus(nextOpts[0] || '');
      setRemark('');
      toast.success(res.message || 'Status updated.');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update status.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Spinner label="Loading assigned complaint..." />;
  if (!complaint) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/officer/dashboard')}
          className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm font-bold text-indigo-600">
              {complaint.complaintId}
            </span>
            <StatusBadge status={complaint.status} />
            <PriorityBadge priority={complaint.priority} />
          </div>
          <h1 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">
            {complaint.title}
          </h1>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: Details, Update Status Form, Attachments */}
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">Complaint Details</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {complaint.description}
            </p>

            <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
              <div className="flex items-start gap-2.5 text-sm">
                <User className="mt-0.5 h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-500">Citizen</p>
                  <p className="font-medium text-slate-900">
                    {complaint.citizen?.name}
                    {complaint.citizen?.phone ? ` • ${complaint.citizen.phone}` : ''}
                  </p>
                  <p className="text-xs text-slate-500">{complaint.citizen?.email}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 text-sm">
                <Building2 className="mt-0.5 h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-500">Department</p>
                  <p className="font-medium text-slate-900">{complaint.department?.name}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 text-sm">
                <Tag className="mt-0.5 h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-500">Category</p>
                  <p className="font-medium text-slate-900">{complaint.category?.name}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 text-sm">
                <MapPin className="mt-0.5 h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-500">Location</p>
                  <p className="font-medium text-slate-900">{complaint.location}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 text-sm sm:col-span-2">
                <Calendar className="mt-0.5 h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-500">Submitted On</p>
                  <p className="font-medium text-slate-900">
                    {new Date(complaint.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Update Status Form */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">Update Status</h2>
            {allowedStatuses.length === 0 ? (
              <div className="mt-3 flex items-center gap-2 rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
                <CheckCircle className="h-5 w-5 text-emerald-600" />
                <span>
                  This complaint is <strong>{complaint.status}</strong> and has no further workflow transitions.
                </span>
              </div>
            ) : (
              <form onSubmit={handleUpdateStatus} className="mt-4 space-y-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Next Status <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value)}
                    required
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  >
                    {allowedStatuses.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Officer Remark <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={remark}
                    onChange={(e) => setRemark(e.target.value)}
                    placeholder="Document inspection findings, action taken, or resolution notes..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
                  >
                    {submitting ? 'Updating...' : 'Save Status Update'}
                  </button>
                </div>
              </form>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-base font-semibold text-slate-900">Attachments</h2>
            <AttachmentGallery
              complaintId={complaint._id}
              attachments={complaint.attachments}
            />
          </div>
        </div>

        {/* Right: Timeline */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-base font-semibold text-slate-900">Status Timeline</h2>
          <ComplaintTimeline timeline={complaint.timeline} />
        </div>
      </div>
    </div>
  );
}
