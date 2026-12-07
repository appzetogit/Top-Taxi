import React from 'react';
import { ChevronLeft, ChevronRight, ClipboardList, Eye, Loader2, RefreshCw, Search } from 'lucide-react';
import { adminService } from '../../services/adminService';
import AdminPageHeader from '../../components/ui/AdminPageHeader.jsx';
import BookingTypeBadge, { BOOKING_TYPES } from '../../components/ui/BookingTypeBadge.jsx';
import BookingDetailsDrawer from '../../components/ui/BookingDetailsDrawer.jsx';
import { RideDetailsDrawer } from '../operations/RideOperationsPage.jsx';

const STATUSES = [
  { key: '', label: 'All', count: 'all' },
  { key: 'upcoming', label: 'Upcoming', count: 'upcoming', chip: 'bg-amber-100 text-amber-800' },
  { key: 'active', label: 'Active now', count: 'active', chip: 'bg-blue-100 text-blue-800' },
  { key: 'completed', label: 'Completed', count: 'completed', chip: 'bg-emerald-100 text-emerald-800' },
  { key: 'cancelled', label: 'Cancelled', count: 'cancelled', chip: 'bg-rose-100 text-rose-800' },
];
const STATUS_CHIP = Object.fromEntries(STATUSES.map((s) => [s.key, s.chip]));
// Where each kind is acted on (this page only shows them).
const MANAGE = {
  rental: { to: '/taxi/admin/pricing/rental-requests', label: 'Manage in Rental Requests' },
  pooling: { to: '/taxi/admin/pooling/bookings', label: 'Manage in Pooling Bookings' },
  tour: { to: '/taxi/admin/pricing/tour-bookings', label: 'Manage in Tour Bookings' },
};
const EMPTY = { results: [], typeCounts: {}, statusCounts: {}, paginator: {} };

const money = (value) => `₹${Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
const formatWhen = (value) => {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime())
    ? date.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : '--';
};

const AllBookings = () => {
  const [filters, setFilters] = React.useState({ type: '', status: '', search: '', from: '', to: '', page: 1 });
  const [searchInput, setSearchInput] = React.useState('');
  const [data, setData] = React.useState(EMPTY);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');
  const [selected, setSelected] = React.useState(null);
  const requestRef = React.useRef(0);

  // Any change to what is asked for starts again from page 1.
  const setFilter = React.useCallback((key, value) => setFilters((f) => (f[key] === value ? f : { ...f, page: 1, [key]: value })), []);

  React.useEffect(() => {
    const timer = setTimeout(() => setFilter('search', searchInput.trim()), 350);
    return () => clearTimeout(timer);
  }, [searchInput, setFilter]);

  const load = React.useCallback(async () => {
    const requestId = ++requestRef.current;
    setLoading(true);
    try {
      const response = await adminService.getAllBookings(filters);
      if (requestId !== requestRef.current) return;
      setData({ ...EMPTY, ...(response?.data || {}) });
      setError('');
    } catch (err) {
      if (requestId !== requestRef.current) return;
      setData(EMPTY);
      setError(err?.response?.data?.message || err?.message || 'Could not load bookings');
    } finally {
      if (requestId === requestRef.current) setLoading(false);
    }
  }, [filters]);

  React.useEffect(() => {
    load();
  }, [load]);

  const { current_page: page = 1, last_page: lastPage = 1, total = 0 } = data.paginator;
  const typeCards = [['', { label: 'All bookings', icon: ClipboardList, solid: 'bg-slate-700' }], ...Object.entries(BOOKING_TYPES)];
  const inputClass = 'h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-blue-500';

  return (
    <div className="min-h-screen bg-slate-50 p-4 lg:p-6">
      <AdminPageHeader
        title="All Bookings"
        right={(
          <button type="button" onClick={load} className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-600">
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
        )}
      />

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
        {typeCards.map(([key, look]) => {
          const Icon = look.icon;
          const active = filters.type === key;
          return (
            <button
              key={key || 'all'}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter('type', key)}
              className={`rounded-xl border bg-white p-3 text-left shadow-sm transition ${active ? 'border-blue-600 ring-2 ring-blue-200' : 'border-slate-200 hover:border-slate-300'}`}
            >
              <span className={`flex h-9 w-9 items-center justify-center rounded-lg text-white ${look.solid}`}><Icon size={18} /></span>
              <p className="mt-2 text-2xl font-bold text-slate-900">{data.typeCounts[key || 'all'] ?? 0}</p>
              <p className="text-xs font-semibold text-slate-500">{look.label}</p>
            </button>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4">
          <div className="flex flex-wrap gap-2">
            {STATUSES.map((item) => (
              <button
                key={item.count}
                type="button"
                aria-pressed={filters.status === item.key}
                onClick={() => setFilter('status', item.key)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-bold ${filters.status === item.key ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
              >
                {item.label} ({data.statusCounts[item.count] ?? 0})
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Id, name, phone, place" className={`${inputClass} w-60 pl-9`} />
            </div>
            <input type="date" aria-label="Booked from" value={filters.from} max={filters.to || undefined} onChange={(e) => setFilter('from', e.target.value)} className={inputClass} />
            <input type="date" aria-label="Booked to" value={filters.to} min={filters.from || undefined} onChange={(e) => setFilter('to', e.target.value)} className={inputClass} />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50">
              <tr>
                {['Booking', 'Customer', 'Pickup / Drop', 'When', 'Driver / Vehicle', 'Amount', 'Status', ''].map((heading) => (
                  <th key={heading} className="whitespace-nowrap px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && !data.results.length ? (
                <tr><td colSpan={8} className="py-20"><Loader2 className="mx-auto animate-spin text-slate-300" size={30} /></td></tr>
              ) : error || !data.results.length ? (
                <tr><td colSpan={8} className={`py-20 text-center text-sm ${error ? 'text-rose-600' : 'text-slate-400'}`}>{error || 'No bookings match these filters.'}</td></tr>
              ) : data.results.map((row) => (
                <tr key={`${row.kind}:${row.id}`} onClick={() => setSelected(row)} className="cursor-pointer align-top hover:bg-slate-50">
                  <td className="px-4 py-4">
                    <BookingTypeBadge type={row.type} />
                    <p className="mt-1.5 whitespace-nowrap text-sm font-bold text-slate-900">{row.code}</p>
                    <p className="whitespace-nowrap text-xs text-slate-400">Booked {formatWhen(row.createdAt)}</p>
                  </td>
                  <td className="px-4 py-4 text-sm">
                    <p className="font-bold text-slate-800">{row.customer.name || '--'}</p>
                    <p className="text-xs text-slate-500">{row.customer.phone}</p>
                  </td>
                  <td className="min-w-[220px] max-w-[300px] px-4 py-4 text-xs text-slate-600">
                    <p className="line-clamp-2"><span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-emerald-500" />{row.from || '--'}</p>
                    {row.to ? <p className="mt-1 line-clamp-2"><span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-rose-500" />{row.to}</p> : null}
                    {row.info ? <p className="mt-1 font-semibold text-slate-400">{row.info}</p> : null}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-600">{formatWhen(row.when)}</td>
                  <td className="px-4 py-4 text-sm text-slate-600">{row.driver || <span className="text-slate-300">--</span>}</td>
                  <td className="whitespace-nowrap px-4 py-4">
                    <p className="text-sm font-bold text-slate-900">{money(row.amount)}</p>
                    <p className="text-xs text-slate-500">{row.payment}</p>
                  </td>
                  <td className="px-4 py-4">
                    <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold ${STATUS_CHIP[row.status]}`}>{row.statusLabel}</span>
                  </td>
                  <td className="px-4 py-4">
                    <button type="button" aria-label={`View ${row.code}`} onClick={() => setSelected(row)} className="text-slate-400 hover:text-blue-600"><Eye size={18} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 text-sm text-slate-500">
          <span>{total} booking(s)</span>
          <div className="flex items-center gap-2">
            <button type="button" aria-label="Previous page" disabled={page <= 1} onClick={() => setFilters((f) => ({ ...f, page: page - 1 }))} className="rounded-lg border border-slate-200 p-2 disabled:opacity-40"><ChevronLeft size={15} /></button>
            <span>Page {page} / {lastPage}</span>
            <button type="button" aria-label="Next page" disabled={page >= lastPage} onClick={() => setFilters((f) => ({ ...f, page: page + 1 }))} className="rounded-lg border border-slate-200 p-2 disabled:opacity-40"><ChevronRight size={15} /></button>
          </div>
        </div>
      </div>

      {selected?.kind === 'ride' && <RideDetailsDrawer rideId={selected.id} onClose={() => setSelected(null)} />}
      {selected && selected.kind !== 'ride' && (
        <BookingDetailsDrawer booking={selected} manage={MANAGE[selected.kind]} onClose={() => setSelected(null)} />
      )}
    </div>
  );
};

export default AllBookings;
