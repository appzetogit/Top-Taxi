import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  BadgeIndianRupee,
  Briefcase,
  Car,
  CheckCircle2,
  CircleAlert,
  Clock,
  CreditCard,
  IndianRupee,
  Navigation,
  Percent,
  ShieldAlert,
  ShieldCheck,
  Star,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
  Wallet,
  XCircle,
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import { BACKEND_LABEL } from '../../../../shared/api/runtimeConfig';
import BookingTypeBadge from '../../components/ui/BookingTypeBadge.jsx';

const REFRESH_MS = 20000;
const money = (value) => `₹${Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: 0 })}`;
const num = (value) => Number(value || 0).toLocaleString('en-IN');

const TONES = {
  emerald: 'from-white to-emerald-50 border-emerald-200 text-emerald-600',
  blue: 'from-white to-blue-50 border-blue-200 text-blue-600',
  amber: 'from-white to-amber-50 border-amber-200 text-amber-600',
  violet: 'from-white to-violet-50 border-violet-200 text-violet-600',
  rose: 'from-white to-rose-50 border-rose-200 text-rose-600',
  cyan: 'from-white to-cyan-50 border-cyan-200 text-cyan-600',
  orange: 'from-white to-orange-50 border-orange-200 text-orange-600',
  slate: 'from-white to-slate-50 border-slate-200 text-slate-600',
};

const StatCard = ({ label, value, hint, icon: Icon, tone = 'blue', onClick, loading }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={!onClick}
    className={`rounded-2xl border bg-gradient-to-br p-4 text-left shadow-sm transition-all ${TONES[tone]} ${onClick ? 'cursor-pointer hover:-translate-y-0.5 hover:shadow-md' : 'cursor-default'}`}
  >
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="truncate text-[11px] font-bold uppercase tracking-[0.14em] text-neutral-500">{label}</p>
        {loading ? (
          <div className="mt-2 h-7 w-20 animate-pulse rounded bg-neutral-200" />
        ) : (
          <p className="mt-1.5 truncate text-2xl font-bold leading-none text-neutral-900">{value}</p>
        )}
        <p className="mt-2 truncate text-xs text-neutral-500">{hint}</p>
      </div>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white bg-white shadow-sm">
        <Icon size={18} />
      </span>
    </div>
  </button>
);

const Panel = ({ title, subtitle, right, children, className = '' }) => (
  <section className={`rounded-2xl border border-neutral-200 bg-white shadow-sm ${className}`}>
    <div className="flex items-start justify-between gap-3 border-b border-neutral-100 px-5 py-4">
      <div>
        <h3 className="text-base font-bold text-neutral-900">{title}</h3>
        {subtitle ? <p className="mt-0.5 text-xs text-neutral-500">{subtitle}</p> : null}
      </div>
      {right}
    </div>
    <div className="p-5">{children}</div>
  </section>
);

const Pill = ({ children }) => (
  <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-600">{children}</span>
);

const Empty = ({ text }) => <p className="py-10 text-center text-sm text-neutral-400">{text}</p>;

/** Bars with a value label on top; `series` is [{label, value}]. */
const BarChart = ({ series, color = '#2563eb', format = num, height = 180 }) => {
  const max = Math.max(...series.map((item) => item.value), 0);
  if (!series.length || max === 0) return <Empty text="No data yet" />;
  return (
    <div className="flex items-end gap-3" style={{ height }}>
      {series.map((item) => (
        <div key={item.label} className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5">
          <span className="text-[11px] font-semibold text-neutral-600 opacity-0 transition-opacity group-hover:opacity-100">{format(item.value)}</span>
          <div className="flex w-full flex-1 items-end rounded-lg bg-neutral-50">
            <div className="w-full rounded-lg transition-all duration-500" style={{ height: `${Math.max((item.value / max) * 100, item.value > 0 ? 4 : 0)}%`, background: color }} title={`${item.label}: ${format(item.value)}`} />
          </div>
          <span className="text-[11px] font-medium text-neutral-500">{item.label}</span>
        </div>
      ))}
    </div>
  );
};

/** Two stacked series per day (completed / cancelled). */
const StackedBars = ({ days }) => {
  const max = Math.max(...days.map((day) => day.completed + day.cancelled), 0);
  if (!days.length || max === 0) return <Empty text="No trips in the last 7 days" />;
  return (
    <div className="flex h-[180px] items-end gap-3">
      {days.map((day) => (
        <div key={day.key || day.label} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
          <div className="flex w-full flex-1 flex-col-reverse overflow-hidden rounded-lg bg-neutral-50" title={`${day.label}: ${day.completed} completed, ${day.cancelled} cancelled`}>
            <div style={{ height: `${(day.completed / max) * 100}%`, background: '#2563eb' }} />
            <div style={{ height: `${(day.cancelled / max) * 100}%`, background: '#f43f5e' }} />
          </div>
          <span className="text-[11px] font-medium text-neutral-500">{day.label}</span>
        </div>
      ))}
    </div>
  );
};

const LineChart = ({ points, color = '#10b981', format = money }) => {
  const [hover, setHover] = useState(null);
  const max = Math.max(...points.map((p) => Number(p.amount || 0)), 0);
  if (!points.length || max === 0) return <Empty text="No earnings yet" />;
  const coords = points.map((p, i) => ({
    ...p,
    x: points.length === 1 ? 200 : (i / (points.length - 1)) * 400,
    y: 90 - (Number(p.amount || 0) / max) * 70,
  }));
  const line = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
  return (
    <div className="relative">
      {hover ? (
        <div className="absolute left-0 top-0 z-10 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs shadow">
          <span className="font-semibold text-neutral-500">{hover.label}</span> <span className="font-bold text-neutral-900">{format(hover.amount)}</span>
        </div>
      ) : null}
      <svg viewBox="0 0 400 100" className="h-[170px] w-full">
        <defs>
          <linearGradient id="taxiDashLine" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.25" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`${line} L ${coords[coords.length - 1].x} 100 L ${coords[0].x} 100 Z`} fill="url(#taxiDashLine)" />
        <path d={line} fill="none" stroke={color} strokeWidth="2.5" />
        {coords.map((c) => (
          <circle key={c.label} cx={c.x} cy={c.y} r="4" fill={color} className="cursor-pointer" onMouseEnter={() => setHover(c)} onMouseLeave={() => setHover(null)} />
        ))}
      </svg>
      <div className="flex justify-between px-1">
        {points.map((p) => <span key={p.label} className="text-[11px] font-medium text-neutral-500">{p.label}</span>)}
      </div>
    </div>
  );
};

const Donut = ({ items, centerLabel = 'Total' }) => {
  const total = items.reduce((sum, item) => sum + Number(item.value || 0), 0);
  let acc = 0;
  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative h-40 w-40 shrink-0">
        <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
          <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f1f5f9" strokeWidth="4" />
          {total > 0 && items.map((item) => {
            const pct = (Number(item.value || 0) / total) * 100;
            const offset = (acc / total) * 100;
            acc += Number(item.value || 0);
            return <circle key={item.label} cx="18" cy="18" r="15.915" fill="none" stroke={item.color} strokeWidth="4" strokeDasharray={`${pct} ${100 - pct}`} strokeDashoffset={-offset} />;
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xs text-neutral-500">{centerLabel}</span>
          <span className="text-xl font-bold text-neutral-900">{num(total)}</span>
        </div>
      </div>
      <ul className="w-full space-y-2.5">
        {items.map((item) => (
          <li key={item.label} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2 text-neutral-600"><i className="h-2.5 w-2.5 rounded-sm" style={{ background: item.color }} />{item.label}</span>
            <span className="font-semibold text-neutral-900">{item.display ?? num(item.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

const STATUS_STYLE = {
  completed: 'bg-emerald-50 text-emerald-700',
  cancelled: 'bg-rose-50 text-rose-700',
  ongoing: 'bg-blue-50 text-blue-700',
  accepted: 'bg-violet-50 text-violet-700',
  searching: 'bg-amber-50 text-amber-700',
};

const Table = ({ head, children }) => (
  <div className="overflow-x-auto">
    <table className="w-full text-left text-sm">
      <thead className="border-b border-neutral-100">
        <tr>{head.map((h) => <th key={h} className="whitespace-nowrap px-3 py-2.5">{h}</th>)}</tr>
      </thead>
      <tbody className="divide-y divide-neutral-100">{children}</tbody>
    </table>
  </div>
);

const when = (value) => {
  if (!value) return '-';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '-' : date.toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
};

const MainDashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatedAt, setUpdatedAt] = useState(null);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const response = await adminService.getDashboardData();
        if (!alive) return;
        setData(response?.data || response || {});
        setError('');
        setUpdatedAt(new Date());
      } catch (err) {
        console.error('Dashboard Fetch Error:', err);
        if (alive) setError(`Dashboard data is unavailable right now. Start the backend on ${BACKEND_LABEL} to load live metrics.`);
      } finally {
        if (alive) setLoading(false);
      }
    };
    load();
    const timer = window.setInterval(load, REFRESH_MS);
    const onVisible = () => { if (document.visibilityState === 'visible') load(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => { alive = false; window.clearInterval(timer); document.removeEventListener('visibilitychange', onVisible); };
  }, []);

  const d = data || {};
  const drivers = d.totalDrivers || {};
  const today = d.todayTrips || {};
  const overall = d.overallTrips || {};
  const todayE = d.todayEarnings || {};
  const allE = d.overallEarnings || {};
  const cancel = d.cancelChart || {};
  const sos = d.notifiedSos || {};
  const fleet = d.liveFleet || {};
  const growth = d.growth || {};
  const days = d.last7Days || [];
  const go = (path) => () => navigate(path);

  const revenueSeries = useMemo(() => days.map((day) => ({ label: day.label, value: day.revenue })), [days]);
  const hourly = useMemo(() => {
    const list = d.todayHourly || [];
    return Array.from({ length: 12 }, (_, i) => ({ label: String(i * 2).padStart(2, '0'), value: (list[i * 2]?.trips || 0) + (list[i * 2 + 1]?.trips || 0) }));
  }, [d.todayHourly]);
  const serviceMix = d.serviceMix || [];
  const paymentMix = d.paymentMix || [];
  const SERVICE_COLORS = ['#2563eb', '#f59e0b', '#10b981', '#8b5cf6'];

  return (
    <div className="space-y-6 text-neutral-900">
      <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-3 px-6 py-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-neutral-500">Admin overview</p>
            <h1 className="mt-1 text-2xl font-bold text-neutral-900">Taxi Operations Command</h1>
          </div>
          <div className="flex items-center gap-3 text-xs text-neutral-500">
            <span className="flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 font-semibold text-emerald-700">
              <i className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" /> Live
            </span>
            {updatedAt ? <span>Updated {updatedAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span> : null}
          </div>
        </div>
      </div>

      {error ? (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <CircleAlert size={18} className="mt-0.5 text-amber-700" />
          <div>
            <p className="text-sm font-bold text-amber-900">Backend offline</p>
            <p className="text-sm text-amber-800">{error}</p>
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard loading={loading} tone="emerald" icon={IndianRupee} label="Gross revenue" value={money(allE.total)} hint="Completed trips, overall" onClick={go('/taxi/admin/earnings')} />
        <StatCard loading={loading} tone="blue" icon={BadgeIndianRupee} label="Today's revenue" value={money(todayE.total)} hint={`${num(today.completed)} trips completed today`} />
        <StatCard loading={loading} tone="violet" icon={Percent} label="Admin commission" value={money(allE.admin_commission)} hint={`Today ${money(todayE.admin_commission)}`} />
        <StatCard loading={loading} tone="amber" icon={Wallet} label="Driver earnings" value={money(allE.driver_earnings)} hint={`Today ${money(todayE.driver_earnings)}`} />

        <StatCard loading={loading} tone="blue" icon={Car} label="Total trips" value={num(overall.total)} hint={`${num(today.total)} requested today`} onClick={go('/taxi/admin/trips')} />
        <StatCard loading={loading} tone="emerald" icon={CheckCircle2} label="Completed trips" value={num(overall.completed)} hint={`Success rate ${d.performance_index || 0}%`} onClick={go('/taxi/admin/trips')} />
        <StatCard loading={loading} tone="rose" icon={XCircle} label="Cancelled trips" value={num(overall.cancelled)} hint={`Cancellation rate ${d.cancellationRate || 0}%`} onClick={go('/taxi/admin/trips')} />
        <StatCard loading={loading} tone="cyan" icon={TrendingUp} label="Average fare" value={money(d.averageFare)} hint="Per completed trip" />

        <StatCard loading={loading} tone="emerald" icon={Activity} label="Drivers online" value={num(fleet.online)} hint={`${num(fleet.onRide)} on a ride right now`} onClick={go('/taxi/admin/drivers')} />
        <StatCard loading={loading} tone="orange" icon={Navigation} label="Live requests" value={num((fleet.searching || 0) + (fleet.ongoing || 0))} hint={`${num(fleet.searching)} searching · ${num(fleet.ongoing)} ongoing`} onClick={go('/taxi/admin/ongoing')} />
        <StatCard loading={loading} tone="blue" icon={UserPlus} label="Drivers registered" value={num(drivers.total)} hint={`${num(growth.newDrivers7d)} joined in 7 days`} onClick={go('/taxi/admin/drivers')} />
        <StatCard loading={loading} tone="amber" icon={Clock} label="Waiting approval" value={num(drivers.declined)} hint="Drivers to verify" onClick={go('/taxi/admin/drivers/pending')} />

        <StatCard loading={loading} tone="cyan" icon={ShieldCheck} label="Approved drivers" value={num(drivers.approved)} hint="Verified and active" onClick={go('/taxi/admin/drivers')} />
        <StatCard loading={loading} tone="violet" icon={Users} label="Users registered" value={num(d.totalUsers)} hint={`${num(growth.newUsers7d)} joined in 7 days`} onClick={go('/taxi/admin/users')} />
        <StatCard loading={loading} tone="slate" icon={Briefcase} label="Fleet owners" value={num(d.totalOwners)} hint="Registered owners" />
        <StatCard loading={loading} tone="rose" icon={ShieldAlert} label="SOS and support" value={num(sos.total)} hint={`Assigned ${num(sos.assigned)} · Closed ${num(sos.closed)}`} onClick={go('/taxi/admin/safety')} />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel className="xl:col-span-2" title="Revenue, last 7 days" subtitle="Fare collected from completed trips each day" right={<Pill>{money(days.reduce((s, x) => s + x.revenue, 0))}</Pill>}>
          <BarChart series={revenueSeries} format={money} color="#2563eb" />
        </Panel>
        <Panel title="Trips today" subtitle="By status" right={<Pill>{num(today.total)} trips</Pill>}>
          <Donut items={[
            { label: 'Completed', value: today.completed, color: '#2563eb' },
            { label: 'Cancelled', value: today.cancelled, color: '#f43f5e' },
            { label: 'Scheduled / live', value: today.scheduled, color: '#f59e0b' },
          ]} />
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel className="xl:col-span-2" title="Trips, last 7 days" subtitle="Completed against cancelled" right={<div className="flex gap-3 text-xs text-neutral-500"><span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-blue-600" />Completed</span><span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-rose-500" />Cancelled</span></div>}>
          <StackedBars days={days} />
        </Panel>
        <Panel title="Overall trips" subtitle="All time" right={<Pill>{num(overall.total)} trips</Pill>}>
          <Donut items={[
            { label: 'Completed', value: overall.completed, color: '#10b981' },
            { label: 'Cancelled', value: overall.cancelled, color: '#f43f5e' },
            { label: 'Scheduled / live', value: overall.scheduled, color: '#f59e0b' },
          ]} />
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel title="Monthly earnings" subtitle="Last 4 months">
          <LineChart points={allE.chart || []} />
        </Panel>
        <Panel title="Service mix" subtitle="Trips by service type">
          {serviceMix.length ? (
            <Donut items={serviceMix.map((item, i) => ({ label: item.label.charAt(0).toUpperCase() + item.label.slice(1), value: item.total, color: SERVICE_COLORS[i % 4] }))} />
          ) : <Empty text="No trips yet" />}
        </Panel>
        <Panel title="Payment methods" subtitle="Revenue by how riders paid">
          {paymentMix.length ? (
            <Donut centerLabel="Revenue" items={paymentMix.map((item, i) => ({ label: item.label.charAt(0).toUpperCase() + item.label.slice(1), value: item.amount, display: money(item.amount), color: SERVICE_COLORS[i % 4] }))} />
          ) : <Empty text="No payments yet" />}
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel title="Today's earnings split" subtitle="Where today's money came from">
          <ul className="space-y-3 text-sm">
            {[
              ['Total', todayE.total, IndianRupee],
              ['By cash', todayE.by_cash, Wallet],
              ['By card / online', todayE.by_card, CreditCard],
              ['Admin commission', todayE.admin_commission, ShieldCheck],
              ['Drivers earnings', todayE.driver_earnings, UserCheck],
            ].map(([label, value, Icon]) => (
              <li key={label} className="flex items-center justify-between rounded-xl border border-neutral-100 bg-neutral-50 px-3 py-2.5">
                <span className="flex items-center gap-2.5 text-neutral-600"><Icon size={15} className="text-neutral-500" />{label}</span>
                <span className="font-semibold text-neutral-900">{money(value)}</span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Cancellations" subtitle="Last 4 months" right={<Pill>{num(cancel.total)} total</Pill>}>
          <BarChart series={(cancel.chart || []).map((item) => ({ label: item.label, value: item.total }))} color="#f43f5e" height={140} />
          <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl bg-neutral-50 p-3"><p className="text-neutral-500">By users</p><p className="mt-0.5 text-lg font-bold">{num(cancel.byUser)}</p></div>
            <div className="rounded-xl bg-neutral-50 p-3"><p className="text-neutral-500">No driver found</p><p className="mt-0.5 text-lg font-bold">{num(cancel.noDriver)}</p></div>
          </div>
        </Panel>
        <Panel title="Today by hour" subtitle="Trip requests, two-hour blocks">
          <BarChart series={hourly} color="#8b5cf6" height={150} />
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel className="xl:col-span-2" title="Recent trips" subtitle="Latest requests across all services" right={<button type="button" onClick={go('/taxi/admin/trips')} className="rounded-lg border border-neutral-200 px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50">View all</button>}>
          {(d.recentRides || []).length ? (
            <Table head={['Customer', 'Route', 'Driver', 'Fare', 'Status', 'Time']}>
              {d.recentRides.map((ride) => (
                <tr key={ride.id}>
                  <td className="whitespace-nowrap px-3 py-3 font-medium text-neutral-900">
                    <p className="mb-1">{ride.user}</p>
                    <BookingTypeBadge type={{ parcel: 'parcel', intercity: 'outstation' }[ride.serviceType]} label={{ parcel: 'Parcel', intercity: 'Outstation' }[ride.serviceType] || 'Ride'} />
                  </td>
                  <td className="max-w-[180px] truncate px-3 py-3 text-neutral-600" title={`${ride.pickup} → ${ride.drop}`}>{ride.pickup || '-'}{ride.drop ? ` → ${ride.drop}` : ''}</td>
                  <td className="whitespace-nowrap px-3 py-3 text-neutral-600">{ride.driver || '-'}</td>
                  <td className="whitespace-nowrap px-3 py-3 font-semibold">{money(ride.fare)}</td>
                  <td className="px-3 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${STATUS_STYLE[ride.status] || 'bg-neutral-100 text-neutral-600'}`}>{ride.status}</span></td>
                  <td className="whitespace-nowrap px-3 py-3 text-neutral-500">{when(ride.createdAt)}</td>
                </tr>
              ))}
            </Table>
          ) : <Empty text="No trips yet" />}
        </Panel>

        <div className="space-y-6">
          <Panel title="Top drivers" subtitle="By completed trips">
            {(d.topDrivers || []).length ? (
              <ul className="space-y-3">
                {d.topDrivers.map((driver, index) => (
                  <li key={driver.id} className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-sm font-bold text-neutral-600">{index + 1}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-neutral-900">{driver.name}</p>
                      <p className="truncate text-xs text-neutral-500">{driver.vehicleNumber || driver.phone || '-'}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">{num(driver.trips)} trips</p>
                      <p className="flex items-center justify-end gap-1 text-xs text-neutral-500">{driver.rating ? <><Star size={11} className="fill-amber-400 text-amber-400" />{driver.rating.toFixed(1)} · </> : null}{money(driver.earnings)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : <Empty text="No completed trips yet" />}
          </Panel>
          <Panel title="New users" subtitle="Latest sign-ups">
            {(d.recentUsers || []).length ? (
              <ul className="space-y-3">
                {d.recentUsers.map((user) => (
                  <li key={user.id} className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-600">{(user.name || 'U').charAt(0).toUpperCase()}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-neutral-900">{user.name}</p>
                      <p className="text-xs text-neutral-500">{user.phone || '-'}</p>
                    </div>
                    <span className="text-xs text-neutral-500">{when(user.createdAt)}</span>
                  </li>
                ))}
              </ul>
            ) : <Empty text="No users yet" />}
          </Panel>
        </div>
      </div>
    </div>
  );
};

export default MainDashboard;
