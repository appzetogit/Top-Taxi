import React from 'react';
import { Phone, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import BookingTypeBadge from './BookingTypeBadge.jsx';

// Details of a rental, pooling or tour booking: `booking.sections` is [{ title, rows: [[label, value]] }].
const BookingDetailsDrawer = ({ booking, onClose, manage }) => {
  React.useEffect(() => {
    const onKey = (event) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[70] flex justify-end bg-slate-900/40" onClick={onClose}>
      <aside className="h-full w-full max-w-[560px] overflow-y-auto bg-slate-50 shadow-2xl" onClick={(event) => event.stopPropagation()}>
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-4">
          <div className="min-w-0">
            <BookingTypeBadge type={booking.type} />
            <h2 className="mt-1 truncate text-lg font-bold text-slate-900">{booking.code}</h2>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">{booking.statusLabel}</span>
            <button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-2 text-slate-500 hover:bg-slate-100">
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="space-y-4 p-5">
          {booking.customer?.phone ? (
            <a href={`tel:${booking.customer.phone}`} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white">
              <Phone size={15} /> Call {booking.customer.name || booking.customer.phone}
            </a>
          ) : null}
          {(booking.sections || []).filter((s) => s.rows.length).map((section) => (
            <section key={section.title} className="rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="mb-2 text-sm font-bold text-slate-800">{section.title}</h3>
              {section.rows.map(([label, value]) => (
                <div key={label} className="flex items-start justify-between gap-4 border-t border-slate-100 py-2 text-sm">
                  <span className="text-slate-500">{label}</span>
                  <span className="break-words text-right font-semibold text-slate-800">{value}</span>
                </div>
              ))}
            </section>
          ))}
          {manage ? (
            <Link to={manage.to} className="block rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-center text-sm font-bold text-slate-700 hover:bg-slate-50">
              {manage.label}
            </Link>
          ) : null}
        </div>
      </aside>
    </div>
  );
};

export default BookingDetailsDrawer;
