import React, { useEffect, useState } from 'react';
import {
  CalendarDays,
  Search,
  ChevronRight,
  Eye,
  User,
  MapPin,
  Clock,
  IndianRupee,
  CheckCircle2,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import toast from 'react-hot-toast';
import BookingTypeBadge from '../../components/ui/BookingTypeBadge.jsx';
import BookingDetailsDrawer from '../../components/ui/BookingDetailsDrawer.jsx';

const PoolingBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selected, setSelected] = useState(null);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const response = await adminService.getPoolingBookings();
      setBookings(response.data || []);
    } catch (error) {
      toast.error('Failed to load pooling bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleStatusChange = async (id, status) => {
    try {
      await adminService.updatePoolingBookingStatus(id, status);
      toast.success(`Booking ${status} successfully`);
      loadBookings();
    } catch (error) {
      toast.error('Failed to update booking status');
    }
  };

  // Travel dates are compared as calendar days in India, as YYYY-MM-DD.
  const istDay = (value) => {
    const time = value ? new Date(value).getTime() : NaN;
    return Number.isFinite(time) ? new Date(time + 5.5 * 3600000).toISOString().slice(0, 10) : '';
  };

  const needle = searchTerm.trim().toLowerCase();
  const filteredBookings = bookings.filter((b) => {
    if (statusFilter && (b.bookingStatus || '') !== statusFilter) return false;
    if (paymentFilter && (b.paymentStatus || '') !== paymentFilter) return false;
    const day = istDay(b.travelDate);
    if (fromDate && (!day || day < fromDate)) return false;
    if (toDate && (!day || day > toDate)) return false;
    if (!needle) return true;
    return [b.bookingId, b.user?.name, b.user?.phone, b.route?.routeName]
      .some((value) => String(value || '').toLowerCase().includes(needle));
  });

  const statusCounts = bookings.reduce((acc, b) => ({ ...acc, [b.bookingStatus]: (acc[b.bookingStatus] || 0) + 1 }), {});
  const activeFilterCount = [statusFilter, paymentFilter, fromDate, toDate].filter(Boolean).length;
  const totalPages = Math.max(1, Math.ceil(filteredBookings.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedBookings = filteredBookings.slice((safePage - 1) * pageSize, safePage * pageSize);
  const showingFrom = filteredBookings.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const showingTo = Math.min(filteredBookings.length, safePage * pageSize);

  useEffect(() => {
    setPage(1);
  }, [searchTerm, statusFilter, paymentFilter, fromDate, toDate, pageSize]);

  const getStatusStyle = (status) => {
    switch (status) {
      case 'confirmed': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'completed': return 'bg-indigo-50 text-indigo-600 border-indigo-100';
      case 'cancelled': return 'bg-rose-50 text-rose-600 border-rose-100';
      default: return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  const openDetails = (b) => {
    const rows = (list) => list.filter(([, value]) => value);
    setSelected({
      type: 'pooling',
      code: b.bookingId || b._id.slice(-8),
      statusLabel: b.bookingStatus,
      customer: { name: b.user?.name, phone: b.user?.phone },
      sections: [
        { title: 'Journey', rows: rows([['Route', b.route?.routeName], ['Pickup', b.pickupLabel], ['Drop', b.dropLabel], ['Travel date', istDay(b.travelDate)], ['Schedule', b.scheduleId], ['Seats', [b.seatsBooked, (b.selectedSeats || []).join(', ')].filter(Boolean).join(' · ')], ['Vehicle', [b.vehicle?.name, b.vehicle?.vehicleNumber].filter(Boolean).join(' · ')], ['Boarding OTP', b.otp]]) },
        { title: 'Customer', rows: rows([['Name', b.user?.name], ['Phone', b.user?.phone], ['Email', b.user?.email]]) },
        { title: 'Payment', rows: rows([['Base fare', b.baseFare ? `₹${b.baseFare}` : ''], ['Service tax', b.serviceTaxAmount ? `₹${b.serviceTaxAmount}` : ''], ['Total', `₹${b.fare}`], ['Platform commission', b.adminCommissionAmount ? `₹${b.adminCommissionAmount}` : ''], ['Status', b.paymentStatus], ['Payment id', b.payment?.paymentId]]) },
      ],
    });
  };

  return (
    <div className="min-h-screen bg-slate-50/50 p-6 lg:p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-slate-400 mb-2">
          <span>Car Pooling</span>
          <ChevronRight size={12} />
          <span className="text-indigo-600">Bookings</span>
        </div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Pooling Bookings</h1>
            <p className="text-sm font-medium text-slate-500">Monitor and manage all car pooling reservations</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={loadBookings}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50"
            >
              Refresh Data
            </button>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search by ID, User, or Route..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm font-medium outline-none transition-all focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
          />
        </div>
      </div>

      <div className="mb-6 flex flex-wrap items-end gap-3">
        <label className="text-xs font-bold tracking-wide text-slate-400">
          Status
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="mt-1 block rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-bold normal-case tracking-normal text-slate-700 outline-none">
            <option value="">All ({bookings.length})</option>
            {['confirmed', 'completed', 'cancelled'].map((value) => (
              <option key={value} value={value}>{value.charAt(0).toUpperCase() + value.slice(1)} ({statusCounts[value] || 0})</option>
            ))}
          </select>
        </label>
        <label className="text-xs font-bold tracking-wide text-slate-400">
          Payment
          <select value={paymentFilter} onChange={(e) => setPaymentFilter(e.target.value)} className="mt-1 block rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-bold normal-case tracking-normal text-slate-700 outline-none">
            <option value="">All</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
          </select>
        </label>
        <label className="text-xs font-bold tracking-wide text-slate-400">
          Travel from
          <input type="date" value={fromDate} max={toDate || undefined} onChange={(e) => setFromDate(e.target.value)} className="mt-1 block rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-bold normal-case tracking-normal text-slate-700 outline-none" />
        </label>
        <label className="text-xs font-bold tracking-wide text-slate-400">
          Travel to
          <input type="date" value={toDate} min={fromDate || undefined} onChange={(e) => setToDate(e.target.value)} className="mt-1 block rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-bold normal-case tracking-normal text-slate-700 outline-none" />
        </label>
        <button
          type="button"
          disabled={activeFilterCount === 0}
          onClick={() => { setStatusFilter(''); setPaymentFilter(''); setFromDate(''); setToDate(''); }}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-600 disabled:opacity-40"
        >
          Clear filters
        </button>
      </div>

      {/* Bookings Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/30">
                <th className="px-6 py-5 text-xs font-bold tracking-wide text-slate-400">Booking ID</th>
                <th className="px-6 py-5 text-xs font-bold tracking-wide text-slate-400">Customer</th>
                <th className="px-6 py-5 text-xs font-bold tracking-wide text-slate-400">Route & Date</th>
                <th className="px-6 py-5 text-xs font-bold tracking-wide text-slate-400">Details</th>
                <th className="px-6 py-5 text-xs font-bold tracking-wide text-slate-400">Fare</th>
                <th className="px-6 py-5 text-xs font-bold tracking-wide text-slate-400">Status</th>
                <th className="px-6 py-5 text-xs font-bold tracking-wide text-slate-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center">
                    <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
                  </td>
                </tr>
              ) : filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-20 text-center">
                    <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-slate-50 text-slate-300">
                      <CalendarDays size={32} />
                    </div>
                    <p className="text-sm font-bold text-slate-900 tracking-tight">No Bookings Found</p>
                    <p className="mt-1 text-xs font-medium text-slate-400">Your car pooling booking requests will appear here.</p>
                  </td>
                </tr>
              ) : (
                pagedBookings.map((booking) => (
                  <tr key={booking._id} className="group transition hover:bg-slate-50/50">
                    <td className="px-6 py-5">
                      <BookingTypeBadge type="pooling" />
                      <p className="mt-1.5 text-sm font-bold text-slate-900">#{booking.bookingId || booking._id.slice(-8)}</p>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 font-bold text-xs">
                          {booking.user?.name?.charAt(0) || 'U'}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{booking.user?.name || 'Unknown'}</p>
                          <p className="text-xs font-bold text-slate-400">{booking.user?.phone || 'No phone'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-start gap-2">
                        <MapPin size={14} className="mt-0.5 text-slate-400" />
                        <div>
                          <p className="text-sm font-bold text-slate-900">{booking.route?.routeName || 'N/A'}</p>
                          {booking.pickupLabel ? <p className="text-xs text-slate-600">{booking.pickupLabel} → {booking.dropLabel}</p> : null}
                          <p className="text-xs font-medium text-slate-500">
                            {new Date(booking.travelDate).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
                          <Clock size={12} />
                          <span>{booking.scheduleId || 'Standard'}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
                          <User size={12} />
                          <span>{booking.seatsBooked} Seats</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-1 font-bold text-slate-900">
                        <IndianRupee size={12} className="text-slate-400" />
                        <span>{booking.fare}</span>
                      </div>
                      <p className={`text-xs font-bold tracking-wide ${
                        booking.paymentStatus === 'paid' ? 'text-emerald-500' : 'text-amber-500'
                      }`}>
                        {booking.paymentStatus}
                      </p>
                    </td>
                    <td className="px-6 py-5">
                      <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-bold tracking-wide ${getStatusStyle(booking.bookingStatus)}`}>
                        {booking.bookingStatus}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2">
                        {booking.bookingStatus === 'confirmed' && (
                          <>
                            <button 
                              onClick={() => handleStatusChange(booking._id, 'completed')}
                              className="rounded-lg bg-emerald-50 p-2 text-emerald-600 transition hover:bg-emerald-600 hover:text-white"
                              title="Complete Booking"
                            >
                              <CheckCircle2 size={16} />
                            </button>
                            <button 
                              onClick={() => handleStatusChange(booking._id, 'cancelled')}
                              className="rounded-lg bg-rose-50 p-2 text-rose-600 transition hover:bg-rose-600 hover:text-white"
                              title="Cancel Booking"
                            >
                              <XCircle size={16} />
                            </button>
                          </>
                        )}
                        <button type="button" onClick={() => openDetails(booking)} title="View details" aria-label="View details" className="rounded-lg bg-slate-50 p-2 text-slate-500 transition hover:bg-slate-200">
                          <Eye size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 px-6 py-4 sm:flex-row">
          <p className="text-xs font-bold text-slate-500">
            Showing {showingFrom} to {showingTo} of {filteredBookings.length} bookings
          </p>
          <div className="flex items-center gap-2">
            <select value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))} className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-bold text-slate-600">
              {[10, 25, 50].map((n) => <option key={n} value={n}>{n} / page</option>)}
            </select>
            <button type="button" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 disabled:opacity-40">Previous</button>
            <span className="text-xs font-bold text-slate-500">Page {safePage} / {totalPages}</span>
            <button type="button" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 disabled:opacity-40">Next</button>
          </div>
        </div>
      </div>
      {selected && <BookingDetailsDrawer booking={selected} onClose={() => setSelected(null)} />}
    </div>
  );
};

export default PoolingBookings;
