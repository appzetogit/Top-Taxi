import React from 'react';
import BookingTypeBadge, { BOOKING_TYPES } from './BookingTypeBadge.jsx';
import { RideDetailsDrawer } from '../../pages/operations/RideOperationsPage.jsx';

const STATUS_CHIP = {
  COMPLETED: 'bg-emerald-100 text-emerald-800',
  CANCELLED: 'bg-rose-100 text-rose-800',
  UPCOMING: 'bg-amber-100 text-amber-800',
  ACCEPTED: 'bg-blue-100 text-blue-800',
  ONGOING: 'bg-blue-100 text-blue-800',
};

const formatWhen = (value) =>
  value ? new Date(value).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '--';

// The ride and parcel bookings of one rider or driver. `rows` are the rows the ride request pages use.
const RideHistoryTable = ({ rows = [], emptyText = 'No bookings yet.' }) => {
  const [type, setType] = React.useState('');
  const [selectedId, setSelectedId] = React.useState(null);
  const types = Object.keys(BOOKING_TYPES).filter((key) => rows.some((row) => row.bookingType === key));
  const shown = type ? rows.filter((row) => row.bookingType === type) : rows;

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap gap-2 border-b border-slate-200 p-4">
        {['', ...types].map((key) => (
          <button
            key={key || 'all'}
            type="button"
            aria-pressed={type === key}
            onClick={() => setType(key)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-bold ${type === key ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
          >
            {key ? BOOKING_TYPES[key].label : 'All'} ({key ? rows.filter((row) => row.bookingType === key).length : rows.length})
          </button>
        ))}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50">
            <tr>
              {['Booking', 'Rider / Driver', 'Pickup / Drop', 'Fare', 'Status'].map((heading) => (
                <th key={heading} className="whitespace-nowrap px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-500">{heading}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {!shown.length ? (
              <tr><td colSpan={5} className="py-12 text-center text-sm text-slate-400">{emptyText}</td></tr>
            ) : shown.map((row) => (
              <tr key={row.id} onClick={() => setSelectedId(row.id)} className="cursor-pointer align-top hover:bg-slate-50">
                <td className="px-4 py-3">
                  <BookingTypeBadge type={row.bookingType} />
                  <button type="button" className="mt-1.5 block whitespace-nowrap text-sm font-bold text-blue-700">{row.requestId}</button>
                  <p className="whitespace-nowrap text-xs text-slate-400">{formatWhen(row.date)}</p>
                </td>
                <td className="px-4 py-3 text-sm">
                  <p className="font-bold text-slate-800">{row.userName}</p>
                  <p className="text-xs text-slate-500">Driver: {row.driverName}</p>
                </td>
                <td className="min-w-[200px] max-w-[300px] px-4 py-3 text-xs text-slate-600">
                  <p className="line-clamp-2"><span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-emerald-500" />{row.pickupLabel}</p>
                  <p className="mt-1 line-clamp-2"><span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-rose-500" />{row.dropLabel}</p>
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <p className="text-sm font-bold text-slate-900">₹{Number(row.fare || 0).toLocaleString('en-IN')}</p>
                  <p className="text-xs text-slate-500">{[row.paymentOption, row.paymentStatus].filter(Boolean).join(' · ')}</p>
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold ${STATUS_CHIP[row.tripStatus] || 'bg-slate-100 text-slate-600'}`}>{row.statusLabel}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {selectedId && <RideDetailsDrawer rideId={selectedId} onClose={() => setSelectedId(null)} />}
    </div>
  );
};

export default RideHistoryTable;
