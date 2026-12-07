import React from 'react';
import { useParams } from 'react-router-dom';
import { Loader2, Minus, Plus, Star, X } from 'lucide-react';
import { adminService } from '../../services/adminService';
import AdminPageHeader from '../../components/ui/AdminPageHeader.jsx';
import AllBookings from '../bookings/AllBookings.jsx';

const TABS = ['Bookings', 'Wallet', 'Reviews', 'Subscriptions'];
const money = (value) => `₹${Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
const day = (value) => (value ? new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '--');
const dayTime = (value) => (value ? new Date(value).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '--');
const errorText = (error, fallback) => error?.response?.data?.message || error?.message || fallback;

const Card = ({ label, value, tone = 'text-slate-900' }) => (
  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
    <p className="text-xs font-semibold text-slate-500">{label}</p>
    <p className={`mt-1 text-2xl font-bold ${tone}`}>{value}</p>
  </div>
);

const Empty = ({ children }) => (
  <div className="rounded-xl border border-slate-200 bg-white py-14 text-center text-sm text-slate-400">{children}</div>
);

const UserDetails = () => {
  const { id } = useParams();
  const [data, setData] = React.useState(null);
  const [error, setError] = React.useState('');
  const [tab, setTab] = React.useState(TABS[0]);
  const [adjust, setAdjust] = React.useState(null); // { operation, amount, note }
  const [saving, setSaving] = React.useState(false);

  const load = React.useCallback(async () => {
    try {
      const [user, bookings, wallet, subscriptions] = await Promise.all([
        adminService.getUser(id),
        adminService.getAllBookings({ userId: id, limit: 1 }),
        adminService.getUserWalletHistory(id),
        adminService.getUserSubscriptionsByUserId(id),
      ]);
      setData({
        user: user.data,
        summary: bookings.data,
        wallet: wallet.data,
        subscriptions: subscriptions.data?.results || [],
      });
      setError('');
    } catch (err) {
      setError(errorText(err, 'Failed to load user details'));
    }
  }, [id]);

  React.useEffect(() => {
    setData(null);
    load();
  }, [load]);

  const submitAdjust = async (event) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      await adminService.adjustUserWallet(id, {
        operation: adjust.operation,
        amount: Number(adjust.amount),
        description: adjust.note.trim() || undefined,
      });
      setAdjust(null);
      await load();
    } catch (err) {
      alert(errorText(err, 'Failed to adjust wallet'));
    } finally {
      setSaving(false);
    }
  };

  const header = <AdminPageHeader title="User Profile" backTo="/taxi/admin/users" />;
  if (!data) {
    return (
      <div className="min-h-screen bg-slate-50 p-4 lg:p-6">
        {header}
        {error ? <p className="py-20 text-center text-sm text-rose-600">{error}</p> : <Loader2 className="mx-auto mt-20 animate-spin text-slate-300" size={30} />}
      </div>
    );
  }

  const { user, summary, wallet, subscriptions } = data;
  const reviews = user.reviews || [];
  const transactions = wallet.results || [];
  const totalOf = (type) => transactions.filter((t) => t.type === type).reduce((sum, t) => sum + Math.abs(Number(t.amount || 0)), 0);
  const rating = reviews.length ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) : '--';
  const status = user.deletedAt ? 'Deleted' : user.active ? 'Active' : 'Suspended';
  const details = [
    ['Phone', user.phone],
    ['Email', user.email],
    ['Gender', user.gender && user.gender.replace(/^./, (c) => c.toUpperCase())],
    ['Joined', day(user.createdAt)],
    ['Last updated', day(user.updatedAt)],
    ['Delete request', user.deletionRequest?.status !== 'none' && user.deletionRequest?.status],
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-4 lg:p-6">
      {header}

      <div className="mb-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center gap-4">
          {user.profileImage ? (
            <img src={user.profileImage} alt="" className="h-16 w-16 rounded-full object-cover" />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-600 text-2xl font-bold uppercase text-white">{(user.name || 'U')[0]}</div>
          )}
          <div>
            <h2 className="text-xl font-bold text-slate-900">{user.name || 'Unnamed user'}</h2>
            <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>{status}</span>
          </div>
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 md:grid-cols-3 xl:grid-cols-6">
          {details.filter(([label]) => label !== 'Delete request' || user.deletionRequest?.status !== 'none').map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-xs font-semibold text-slate-400">{label}</dt>
              <dd className="mt-0.5 break-words text-sm font-semibold text-slate-800">{value || 'Not given'}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Card label="Total bookings" value={summary.statusCounts?.all || 0} />
        <Card label="Completed" value={summary.statusCounts?.completed || 0} tone="text-emerald-700" />
        <Card label="Cancelled" value={summary.statusCounts?.cancelled || 0} tone="text-rose-700" />
        <Card label="Spent on completed" value={money(summary.completedAmount)} />
        <Card label="Wallet balance" value={money(wallet.balance)} tone="text-blue-700" />
        <Card label="Rating given (avg)" value={rating} />
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={tab === item}
            onClick={() => setTab(item)}
            className={`rounded-lg border px-4 py-2 text-sm font-bold ${tab === item ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 bg-white text-slate-600'}`}
          >
            {item}
          </button>
        ))}
      </div>

      {tab === 'Bookings' && <AllBookings key={id} userId={id} />}

      {tab === 'Wallet' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <Card label="Available balance" value={money(wallet.balance)} tone="text-blue-700" />
            <Card label="Total credited" value={money(totalOf('credit'))} tone="text-emerald-700" />
            <Card label="Total debited" value={money(totalOf('debit'))} tone="text-rose-700" />
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={() => setAdjust({ operation: 'credit', amount: '', note: '' })} className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white"><Plus size={15} /> Credit</button>
            <button type="button" onClick={() => setAdjust({ operation: 'debit', amount: '', note: '' })} className="flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-bold text-white"><Minus size={15} /> Debit</button>
          </div>
          {!transactions.length ? <Empty>No wallet transactions yet.</Empty> : (
            <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
              {transactions.map((t) => (
                <li key={t._id} className="flex items-center justify-between gap-4 px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{t.description || 'Wallet transaction'}</p>
                    <p className="text-xs text-slate-400">{dayTime(t.createdAt)}</p>
                  </div>
                  <p className={`whitespace-nowrap text-sm font-bold ${t.type === 'debit' ? 'text-rose-600' : 'text-emerald-600'}`}>{t.type === 'debit' ? '−' : '+'} {money(Math.abs(t.amount))}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {tab === 'Reviews' && (!reviews.length ? <Empty>This user has not rated any ride yet.</Empty> : (
        <div className="space-y-3">
          {reviews.map((review) => (
            <div key={review._id} className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex gap-1" role="img" aria-label={`${review.rating} out of 5`}>
                  {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={15} className={n <= review.rating ? 'fill-amber-500 text-amber-500' : 'text-slate-200'} />)}
                </div>
                <span className="text-xs text-slate-400">{day(review.createdAt)}</span>
              </div>
              <p className="mt-2 text-sm text-slate-700">{review.comment || 'No comment'}</p>
              <p className="mt-1 text-xs font-semibold text-slate-400">Driver: {review.driver_id?.name || 'Unknown'}</p>
            </div>
          ))}
        </div>
      ))}

      {tab === 'Subscriptions' && (!subscriptions.length ? <Empty>No subscriptions for this user.</Empty> : (
        <div className="space-y-3">
          {subscriptions.map((item) => (
            <div key={item.id} className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-slate-900">{item.name}</p>
                  <p className="text-xs text-slate-500">{[item.vehicle_type?.name, item.transport_type].filter(Boolean).join(' · ')}</p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${item.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>{item.status}</span>
              </div>
              <p className="mt-3 text-sm text-slate-600">
                {money(item.amount)} · {item.benefit_type === 'unlimited' ? 'Unlimited rides' : `${item.rides_used} of ${item.ride_limit} rides used`} · Expires {item.expiresAt ? day(item.expiresAt) : 'never'}
              </p>
            </div>
          ))}
        </div>
      ))}

      {adjust && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-6">
          <form onSubmit={submitAdjust} className="w-full max-w-sm space-y-4 rounded-xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">{adjust.operation === 'credit' ? 'Credit wallet' : 'Debit wallet'}</h3>
              <button type="button" aria-label="Close" onClick={() => setAdjust(null)}><X size={18} /></button>
            </div>
            <label className="block text-sm font-semibold text-slate-600">
              Amount (₹)
              <input type="number" min="1" step="0.01" required autoFocus value={adjust.amount} onChange={(e) => setAdjust({ ...adjust, amount: e.target.value })} className="mt-1 h-11 w-full rounded-lg border border-slate-300 px-3 outline-none focus:border-blue-500" />
            </label>
            <label className="block text-sm font-semibold text-slate-600">
              Note (optional)
              <input value={adjust.note} maxLength={200} onChange={(e) => setAdjust({ ...adjust, note: e.target.value })} className="mt-1 h-11 w-full rounded-lg border border-slate-300 px-3 outline-none focus:border-blue-500" />
            </label>
            <button type="submit" disabled={saving} className={`w-full rounded-lg py-3 text-sm font-bold text-white disabled:opacity-50 ${adjust.operation === 'credit' ? 'bg-emerald-600' : 'bg-rose-600'}`}>
              {saving ? 'Saving…' : `Confirm ${adjust.operation}`}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default UserDetails;
