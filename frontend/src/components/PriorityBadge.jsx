const PRIORITY_STYLES = {
  low: 'bg-slate-100 text-slate-700 border-slate-200',
  medium: 'bg-amber-50 text-amber-700 border-amber-200',
  high: 'bg-rose-100 text-rose-700 border-rose-200',
};

export default function PriorityBadge({ priority }) {
  const key = (priority || 'medium').toLowerCase();
  const style = PRIORITY_STYLES[key] || PRIORITY_STYLES.medium;
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium capitalize ${style}`}
    >
      {key}
    </span>
  );
}
