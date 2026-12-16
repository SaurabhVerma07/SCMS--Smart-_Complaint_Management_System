import { CheckCircle2, Clock, UserCheck, Wrench, XCircle, Archive } from 'lucide-react';
import StatusBadge from './StatusBadge';

const STATUS_ICONS = {
  Pending: Clock,
  Assigned: UserCheck,
  'In Progress': Wrench,
  Resolved: CheckCircle2,
  Rejected: XCircle,
  Closed: Archive,
};

const ICON_BG = {
  Pending: 'bg-amber-100 text-amber-700 border-amber-200',
  Assigned: 'bg-sky-100 text-sky-700 border-sky-200',
  'In Progress': 'bg-indigo-100 text-indigo-700 border-indigo-200',
  Resolved: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  Rejected: 'bg-rose-100 text-rose-700 border-rose-200',
  Closed: 'bg-slate-200 text-slate-700 border-slate-300',
};

export default function ComplaintTimeline({ timeline = [] }) {
  if (!timeline.length) {
    return <p className="text-sm text-slate-500">No timeline events recorded yet.</p>;
  }

  return (
    <ol className="relative space-y-6 border-l-2 border-slate-200 pl-6">
      {timeline.map((entry, idx) => {
        const Icon = STATUS_ICONS[entry.status] || Clock;
        const iconStyle = ICON_BG[entry.status] || ICON_BG.Pending;
        const formattedDate = entry.timestamp
          ? new Date(entry.timestamp).toLocaleString(undefined, {
              dateStyle: 'medium',
              timeStyle: 'short',
            })
          : '';

        return (
          <li key={entry._id || idx} className="relative">
            <span
              className={`absolute -left-[35px] flex h-7 w-7 items-center justify-center rounded-full border ${iconStyle}`}
            >
              <Icon className="h-3.5 w-3.5" />
            </span>

            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <StatusBadge status={entry.status} />
                <span className="text-xs text-slate-500">{formattedDate}</span>
              </div>

              {entry.remark && (
                <p className="mt-2 text-sm text-slate-700">{entry.remark}</p>
              )}

              {entry.updatedBy && (
                <p className="mt-2 text-xs text-slate-500">
                  Updated by{' '}
                  <span className="font-medium text-slate-700">
                    {entry.updatedBy.name || 'System'}
                  </span>
                  {entry.updatedBy.role && (
                    <span className="ml-1 capitalize text-slate-400">
                      ({entry.updatedBy.role})
                    </span>
                  )}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
