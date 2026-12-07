/*
 * Every booking of every kind in one list, for the admin's "All Bookings" page.
 * Read only: each kind is still managed on its own page.
 */
import mongoose from 'mongoose';
import { Ride } from '../../user/models/Ride.js';
import { TourBooking } from '../../user/models/TourBooking.js';
import { RentalBookingRequest } from '../models/RentalBookingRequest.js';
import { PoolingBooking } from '../models/PoolingBooking.js';
import '../models/PoolingRoute.js';
import '../models/PoolingVehicle.js';
import { activeAirports, toRideRow } from './adminRideOperations.js';

// shortcut: newest 500 of each kind are merged in memory; move to a database union when a kind outgrows that.
const PER_KIND = 500;
const TYPES = ['daily_cab', 'outstation', 'airport', 'parcel', 'rental', 'pooling', 'tour'];
const STATUSES = ['upcoming', 'active', 'completed', 'cancelled'];

const text = (value) => String(value ?? '').trim();
const join = (...parts) => parts.map(text).filter(Boolean).join(' · ');
const rupees = (value) => `₹${Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
const when = (value) =>
  value
    ? new Date(value).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : '';
const label = (value) => text(value).replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
const section = (title, rows) => ({ title, rows: rows.filter(([, value]) => text(value)) });

/** Each kind has its own status words; this is the one set the admin filters by. */
export const statusGroup = (status) => {
  const value = text(status).toLowerCase();
  if (/cancel|reject|expired|no_show/.test(value)) return 'cancelled';
  if (value === 'completed') return 'completed';
  if (/assigned|ongoing|active|accepted|completion/.test(value)) return 'active';
  return 'upcoming';
};

const fromRide = (ride, airports) => {
  const row = toRideRow(ride, airports);
  const parcel = row.bookingType === 'parcel';
  return {
    kind: 'ride',
    id: row.id,
    code: row.requestId,
    type: row.bookingType,
    customer: { name: row.userName, phone: row.user?.phone || row.parcel.senderMobile },
    from: row.pickupLabel,
    to: row.dropLabel,
    info: parcel
      ? join(row.parcel.category, row.parcel.weight, row.parcel.receiverName && `to ${row.parcel.receiverName}`)
      : join(row.transportType, row.distanceKm && `${row.distanceKm} km`),
    driver: row.driver ? join(row.driver.name, row.driver.vehicleNumber) : '',
    when: row.scheduledAt || row.date,
    createdAt: row.date,
    amount: row.fare,
    payment: join(row.paymentOption, row.paymentStatus),
    status: statusGroup(row.rideStatus),
    statusLabel: row.statusLabel,
  };
};

export const fromRental = (doc) => {
  const customer = { name: text(doc.userId?.name || doc.contactName), phone: text(doc.userId?.phone || doc.contactPhone) };
  const vehicle = text(doc.assignedVehicle?.name || doc.vehicleName);
  const pack = text(doc.selectedPackage?.label);
  return {
    kind: 'rental',
    id: String(doc._id),
    code: doc.bookingReference || String(doc._id).slice(-8).toUpperCase(),
    type: 'rental',
    customer,
    from: text(doc.serviceLocation?.name || doc.serviceLocation?.address),
    to: '',
    info: join(vehicle, pack),
    driver: text(doc.assignedStaffName),
    when: doc.pickupDateTime || doc.createdAt,
    createdAt: doc.createdAt,
    amount: Number(doc.finalCharge || doc.totalCost || 0),
    payment: join(doc.paymentMethodLabel || doc.paymentMethod, doc.paymentStatus),
    status: statusGroup(doc.status),
    statusLabel: label(doc.status || 'pending'),
    sections: [
      section('Rental', [
        ['Vehicle', vehicle], ['Package', pack], ['Hours asked', doc.requestedHours || ''],
        ['Pickup', when(doc.pickupDateTime)], ['Return', when(doc.returnDateTime)],
        ['Store', join(doc.serviceLocation?.name, doc.serviceLocation?.address)],
        ['KYC', doc.kycCompleted ? 'Completed' : 'Not completed'],
      ]),
      section('Customer', [['Name', customer.name], ['Phone', customer.phone], ['Email', doc.userId?.email || doc.contactEmail]]),
      section('Payment', [
        ['Total', rupees(doc.totalCost)], ['Payable now', rupees(doc.payableNow)],
        ['Final charge', doc.finalCharge ? rupees(doc.finalCharge) : ''],
        ['Method', doc.paymentMethodLabel || doc.paymentMethod], ['Status', label(doc.paymentStatus)],
        ['Payment id', doc.payment?.paymentId],
      ]),
      section('Handled by', [
        ['Staff', join(doc.assignedStaffName, doc.assignedStaffPhone)], ['Assigned', when(doc.assignedAt)],
        ['Completed', when(doc.completedAt)], ['Cancelled', when(doc.cancelledAt)],
        ['Cancel reason', doc.cancelReason], ['Admin note', doc.adminNote], ['Centre note', doc.serviceCenterNote],
      ]),
    ],
  };
};

export const fromPooling = (doc) => {
  const customer = { name: text(doc.user?.name), phone: text(doc.user?.phone) };
  const vehicle = join(doc.vehicle?.name, doc.vehicle?.vehicleNumber);
  const seats = join(`${doc.seatsBooked || 1} seat(s)`, (doc.selectedSeats || []).join(', '));
  return {
    kind: 'pooling',
    id: String(doc._id),
    code: doc.bookingId || String(doc._id).slice(-8).toUpperCase(),
    type: 'pooling',
    customer,
    from: text(doc.pickupLabel || doc.route?.originLabel),
    to: text(doc.dropLabel || doc.route?.destinationLabel),
    info: join(doc.route?.routeName, seats),
    driver: vehicle,
    when: doc.travelDate,
    createdAt: doc.createdAt,
    amount: Number(doc.fare || 0),
    payment: label(doc.paymentStatus),
    status: statusGroup(doc.bookingStatus),
    statusLabel: label(doc.bookingStatus),
    sections: [
      section('Journey', [
        ['Route', doc.route?.routeName], ['Pickup', doc.pickupLabel], ['Drop', doc.dropLabel],
        ['Travel date', when(doc.travelDate)], ['Schedule', doc.scheduleId], ['Seats', seats], ['Vehicle', vehicle], ['Boarding OTP', doc.otp],
      ]),
      section('Customer', [['Name', customer.name], ['Phone', customer.phone], ['Email', doc.user?.email]]),
      section('Payment', [
        ['Base fare', rupees(doc.baseFare)], ['Service tax', rupees(doc.serviceTaxAmount)], ['Total', rupees(doc.fare)],
        ['Platform commission', rupees(doc.adminCommissionAmount)], ['Status', label(doc.paymentStatus)],
        ['Payment id', doc.payment?.paymentId], ['Paid at', when(doc.payment?.paidAt)],
      ]),
    ],
  };
};

export const fromTour = (doc) => {
  const manual = (doc.manualPayments || []).reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const online = [doc.payment, doc.balancePayment].reduce((sum, p) => sum + (p?.status === 'paid' ? Number(p.amount || 0) : 0), 0);
  const destination = text(doc.packageSnapshot?.destination);
  return {
    kind: 'tour',
    id: String(doc._id),
    code: doc.bookingCode || String(doc._id).slice(-8).toUpperCase(),
    type: 'tour',
    customer: { name: text(doc.customerName), phone: text(doc.customerPhone) },
    from: destination,
    to: '',
    info: `${doc.personCount || 0} person(s)`,
    driver: '',
    when: doc.departureSnapshot?.startDate || doc.createdAt,
    createdAt: doc.createdAt,
    amount: Number(doc.totalAmount || 0),
    payment: label(doc.paymentStatus),
    status: statusGroup(doc.status),
    statusLabel: label(doc.status),
    sections: [
      section('Tour', [
        ['Destination', destination], ['Starts', when(doc.departureSnapshot?.startDate)], ['Ends', when(doc.departureSnapshot?.endDate)],
        ['Persons', doc.personCount || ''], ['Price per person', rupees(doc.pricePerPerson)],
        ['Booked by', doc.bookingSource === 'admin' ? 'Admin' : 'Customer'],
      ]),
      section('Customer', [['Name', doc.customerName], ['Phone', doc.customerPhone]]),
      section('Payment', [
        ['Total', rupees(doc.totalAmount)], ['Received', rupees(manual + online)], ['Status', label(doc.paymentStatus)],
        ['Completed', when(doc.completedAt)],
      ]),
    ],
  };
};

const istDay = (value) => (value ? new Date(new Date(value).getTime() + 5.5 * 3600000).toISOString().slice(0, 10) : '');

/** Filters and pages rows already normalised. Counts ignore their own filter, so every chip shows what it would list. */
export const filterBookings = (rows, { type, status, search, from, to, page = 1, limit = 20 } = {}) => {
  const needle = text(search).toLowerCase();
  const base = rows.filter((row) => {
    const day = istDay(row.createdAt);
    if (from && day < from) return false;
    if (to && day > to) return false;
    return !needle || [row.code, row.customer.name, row.customer.phone, row.from, row.to, row.info, row.driver]
      .some((value) => text(value).toLowerCase().includes(needle));
  });
  const ofType = (row) => !TYPES.includes(type) || row.type === type;
  const ofStatus = (row) => !STATUSES.includes(status) || row.status === status;
  const countBy = (list, key, keys) =>
    Object.fromEntries([['all', list.length], ...keys.map((k) => [k, list.filter((row) => row[key] === k).length])]);

  const matched = base.filter((row) => ofType(row) && ofStatus(row));
  const perPage = Math.min(100, Math.max(1, Number.parseInt(limit, 10) || 20));
  const lastPage = Math.max(1, Math.ceil(matched.length / perPage));
  const current = Math.min(lastPage, Math.max(1, Number.parseInt(page, 10) || 1));

  return {
    results: matched.slice((current - 1) * perPage, current * perPage),
    completedAmount: base.filter((row) => row.status === 'completed').reduce((sum, row) => sum + Number(row.amount || 0), 0),
    typeCounts: countBy(base.filter(ofStatus), 'type', TYPES),
    statusCounts: countBy(base.filter(ofType), 'status', STATUSES),
    paginator: { current_page: current, per_page: perPage, total: matched.length, last_page: lastPage },
  };
};

export const listAllBookings = async (query = {}) => {
  // One customer's bookings, for their profile page.
  const userId = mongoose.isValidObjectId(query.userId) ? query.userId : null;
  const of = (field) => (userId ? { [field]: userId } : {});
  const newest = (find) => find.sort({ createdAt: -1 }).limit(PER_KIND).lean();
  const [airports, rides, rentals, pooling, tours] = await Promise.all([
    activeAirports(),
    newest(Ride.find({ adminHiddenAt: null, ...of('userId') })
      .populate('deliveryId', 'parcel')
      .populate('userId', 'name phone email profileImage')
      .populate('driverId', 'name phone vehicleNumber vehicleType')),
    newest(RentalBookingRequest.find(of('userId')).populate('userId', 'name phone email')),
    newest(PoolingBooking.find(of('user'))
      .populate('user', 'name phone email')
      .populate('route', 'routeName originLabel destinationLabel')
      .populate('vehicle', 'name vehicleNumber')),
    newest(TourBooking.find(of('userId'))),
  ]);

  const rows = [
    ...rides.map((ride) => fromRide(ride, airports)),
    ...rentals.map(fromRental),
    ...pooling.map(fromPooling),
    ...tours.map(fromTour),
  ].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

  return filterBookings(rows, query);
};
