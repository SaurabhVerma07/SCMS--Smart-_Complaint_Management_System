import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, MapPin, Building2, Tag, Calendar, UserCheck } from 'lucide-react';
import Spinner from '../../components/Spinner';
import StatusBadge from '../../components/StatusBadge';
import PriorityBadge from '../../components/PriorityBadge';
import AttachmentGallery from '../../components/AttachmentGallery';
import ComplaintTimeline from '../../components/ComplaintTimeline';
import { fetchComplaintDetail } from '../../services/complaintService';
import { getErrorMessage } from '../../services/api';

export default function CitizenComplaintDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadDetail = async () => {
      try {
        const res = await fetchComplaintDetail(id);
        if (active) setComplaint(res.complaint);
      } catch (error) {
        toast.error(getErrorMessage(error, 'Could not load complaint details.'));
        navigate('/citizen/dashboard', { replace: true });
      } finally {
        if (active) setLoading(false);
      }
    };
    loadDetail();
    return () => {
      active = false;
    };
  }, [id, navigate]);

  if (loading) {
    return <Spinner label="Loading complaint timeline..." />;
  }

  if (!complaint) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/citizen/dashboard')}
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
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left column: Details & Attachments */}
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">Description</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {complaint.description}
            </p>

            <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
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
              <div className="flex items-start gap-2.5 text-sm">
                <Calendar className="mt-0.5 h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-500">Submitted On</p>
                  <p className="font-medium text-slate-900">
                    {new Date(complaint.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 text-sm sm:col-span-2">
                <UserCheck className="mt-0.5 h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-500">Assigned Officer</p>
                  <p className="font-medium text-slate-900">
                    {complaint.assignedTo
                      ? `${complaint.assignedTo.name} (${complaint.assignedTo.email})`
                      : 'Awaiting assignment'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-base font-semibold text-slate-900">Attachments</h2>
            <AttachmentGallery
              complaintId={complaint._id}
              attachments={complaint.attachments}
            />
          </div>
        </div>

        {/* Right column: Vertical Timeline */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-base font-semibold text-slate-900">
            Status Timeline
          </h2>
          <ComplaintTimeline timeline={complaint.timeline} />
        </div>
      </div>
    </div>
  );
}
