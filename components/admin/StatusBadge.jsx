const STYLES = {
  published: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  approved: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  active: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  in_stock: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  converted: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  completed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  scheduled: 'bg-blue-100 text-blue-800 border-blue-200',
  contacted: 'bg-sky-100 text-sky-800 border-sky-200',
  in_progress: 'bg-amber-100 text-amber-800 border-amber-200',
  pending: 'bg-amber-100 text-amber-800 border-amber-200',
  under_discussion: 'bg-violet-100 text-violet-800 border-violet-200',
  rejected: 'bg-red-100 text-red-700 border-red-200',
  interested: 'bg-lime-100 text-lime-900 border-lime-300',
  new: 'bg-[#0B2924] text-[#C7F000] border-[#0B2924]',
  draft: 'bg-stone-100 text-stone-700 border-stone-200',
  hidden: 'bg-stone-100 text-stone-600 border-stone-200',
  inactive: 'bg-stone-100 text-stone-600 border-stone-200',
  archived: 'bg-stone-200 text-stone-700 border-stone-300',
  cancelled: 'bg-red-100 text-red-700 border-red-200',
  not_interested: 'bg-red-100 text-red-700 border-red-200',
  closed: 'bg-stone-200 text-stone-700 border-stone-300',
  pre_order: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  coming_soon: 'bg-purple-100 text-purple-800 border-purple-200',
  out_of_stock: 'bg-red-100 text-red-700 border-red-200'
};

export default function StatusBadge({ status = '' }) {
  const key = String(status).toLowerCase();
  const cls = STYLES[key] || 'bg-stone-100 text-stone-700 border-stone-200';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border capitalize whitespace-nowrap ${cls}`}>
      {String(status).replace(/_/g, ' ')}
    </span>
  );
}
