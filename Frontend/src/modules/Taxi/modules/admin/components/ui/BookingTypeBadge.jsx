import React from 'react';
import { Car, KeyRound, Package, Plane, Route, Ticket, Users } from 'lucide-react';

// One look per kind of booking, the same on every admin page.
export const BOOKING_TYPES = {
  daily_cab: { label: 'Ride (Daily Cab)', icon: Car, chip: 'bg-blue-50 text-blue-700 border-blue-200', solid: 'bg-blue-600' },
  outstation: { label: 'Outstation', icon: Route, chip: 'bg-cyan-50 text-cyan-700 border-cyan-200', solid: 'bg-cyan-600' },
  airport: { label: 'Airport Taxi', icon: Plane, chip: 'bg-sky-50 text-sky-700 border-sky-200', solid: 'bg-sky-500' },
  parcel: { label: 'Parcel', icon: Package, chip: 'bg-amber-50 text-amber-700 border-amber-200', solid: 'bg-amber-500' },
  rental: { label: 'Rental', icon: KeyRound, chip: 'bg-rose-50 text-rose-700 border-rose-200', solid: 'bg-rose-500' },
  pooling: { label: 'Car Pooling', icon: Users, chip: 'bg-emerald-50 text-emerald-700 border-emerald-200', solid: 'bg-emerald-600' },
  tour: { label: 'Tour', icon: Ticket, chip: 'bg-teal-50 text-teal-700 border-teal-200', solid: 'bg-teal-600' },
};

const BookingTypeBadge = ({ type, label }) => {
  const look = BOOKING_TYPES[type] || BOOKING_TYPES.daily_cab;
  const Icon = look.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-bold ${look.chip}`}>
      <Icon size={13} /> {label || look.label}
    </span>
  );
};

export default BookingTypeBadge;
