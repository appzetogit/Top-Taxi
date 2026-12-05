import { Car, Clock, MapPin, Package, Percent, Search, ShoppingCart, Star, Utensils, Zap } from 'lucide-react'
import { hexToRgba } from './ui'

/*
 * A phone drawn in CSS, with a screen for each service. No stock photos: these are small
 * illustrations of what each app does, in the colours of the Gogo logo.
 */

const Frame = ({ children, className = '' }) => (
  <div className={`relative mx-auto w-[290px] rounded-[2.6rem] border-[10px] border-slate-900 bg-slate-900 shadow-2xl shadow-slate-900/30 ${className}`}>
    <div className="absolute left-1/2 top-2 z-10 h-5 w-24 -translate-x-1/2 rounded-full bg-slate-900" />
    <div className="relative aspect-[9/18.5] overflow-hidden rounded-[2rem] bg-white">{children}</div>
  </div>
)

const Header = ({ color, title, children }) => (
  <div className="px-4 pb-4 pt-9 text-white" style={{ background: `linear-gradient(160deg, ${color}, ${hexToRgba(color, 0.78)})` }}>
    <p className="text-[10px] font-semibold uppercase tracking-widest opacity-80">Gogo</p>
    <p className="text-lg font-extrabold leading-tight">{title}</p>
    {children}
  </div>
)

const SearchBar = ({ text }) => (
  <div className="mt-3 flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-[11px] font-medium text-slate-400 shadow-sm">
    <Search size={13} /> {text}
  </div>
)

const FoodScreen = ({ color }) => (
  <>
    <Header color={color} title="What are you craving?">
      <SearchBar text="Search restaurants and dishes" />
    </Header>
    <div className="space-y-2.5 p-3">
      {[
        ['Spice Garden', 'North Indian  •  25 min', '4.6'],
        ['Pizza Corner', 'Pizza, Italian  •  30 min', '4.4'],
        ['Biryani House', 'Biryani  •  20 min', '4.7'],
      ].map(([name, meta, rating], i) => (
        <div key={name} className="flex items-center gap-3 rounded-2xl border border-slate-100 p-2.5 shadow-sm">
          <div className="grid h-12 w-12 place-items-center rounded-xl text-white" style={{ background: hexToRgba(color, 0.9 - i * 0.12) }}>
            <Utensils size={18} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12px] font-bold text-slate-900">{name}</p>
            <p className="truncate text-[10px] text-slate-500">{meta}</p>
          </div>
          <span className="flex items-center gap-0.5 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700"><Star size={9} fill="currentColor" />{rating}</span>
        </div>
      ))}
      <div className="rounded-2xl p-3 text-[11px] font-semibold text-white" style={{ background: hexToRgba(color, 0.95) }}>
        <Percent size={12} className="mr-1 inline" /> Offers on your first order
      </div>
    </div>
  </>
)

const QuickScreen = ({ color }) => (
  <>
    <Header color={color} title="Groceries in minutes">
      <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/25 px-3 py-1 text-[11px] font-bold"><Zap size={12} /> Delivery in 10 min</div>
    </Header>
    <div className="grid grid-cols-3 gap-2 p-3">
      {['Milk', 'Fruits', 'Veggies', 'Snacks', 'Bread', 'Eggs', 'Rice', 'Oil', 'Tea'].map((item, i) => (
        <div key={item} className="rounded-2xl border border-slate-100 p-2 text-center shadow-sm">
          <div className="mx-auto mb-1.5 grid h-10 w-10 place-items-center rounded-xl text-white" style={{ background: hexToRgba(color, 0.95 - (i % 3) * 0.15) }}>
            <Zap size={15} />
          </div>
          <p className="text-[10px] font-bold text-slate-800">{item}</p>
          <p className="text-[9px] text-slate-400">{`₹${20 + i * 12}`}</p>
        </div>
      ))}
    </div>
  </>
)

const TaxiScreen = ({ color }) => (
  <>
    <div className="relative h-[58%] overflow-hidden bg-slate-100">
      <div className="absolute inset-0" style={{ background: 'repeating-linear-gradient(0deg, #e8edf3 0 1px, transparent 1px 28px), repeating-linear-gradient(90deg, #e8edf3 0 1px, transparent 1px 28px)' }} />
      <svg viewBox="0 0 200 220" className="absolute inset-0 h-full w-full">
        <path d="M40 190 C 40 130, 120 150, 110 90 S 150 40, 160 30" fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" strokeDasharray="1 9" />
      </svg>
      <div className="absolute left-[18%] top-[78%] grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white shadow-lg" style={{ color }}><Car size={16} /></div>
      <div className="absolute left-[78%] top-[12%] grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-white shadow-lg" style={{ background: color }}><MapPin size={16} /></div>
      <div className="absolute left-3 right-3 top-8 rounded-xl bg-white px-3 py-2 text-[11px] font-semibold text-slate-500 shadow">Where to?</div>
    </div>
    <div className="space-y-2 p-3">
      {[['Mini', '3 min', '₹149'], ['Sedan', '5 min', '₹189'], ['Airport', '8 min', '₹449']].map(([name, eta, fare], i) => (
        <div key={name} className="flex items-center gap-3 rounded-2xl border p-2" style={{ borderColor: i === 0 ? color : '#f1f5f9', background: i === 0 ? hexToRgba(color, 0.07) : 'white' }}>
          <Car size={18} style={{ color }} />
          <div className="flex-1"><p className="text-[11px] font-bold text-slate-900">{name}</p><p className="text-[9px] text-slate-500">{eta} away</p></div>
          <p className="text-[12px] font-extrabold text-slate-900">{fare}</p>
        </div>
      ))}
    </div>
  </>
)

const ShopScreen = ({ color }) => (
  <>
    <Header color={color} title="Shop from trusted sellers">
      <SearchBar text="Search products" />
    </Header>
    <div className="grid grid-cols-2 gap-2.5 p-3">
      {[['Wireless earbuds', '₹1,299'], ['Cotton kurta', '₹599'], ['Steel bottle', '₹349'], ['Desk lamp', '₹799']].map(([name, price], i) => (
        <div key={name} className="overflow-hidden rounded-2xl border border-slate-100 shadow-sm">
          <div className="grid h-16 place-items-center text-white" style={{ background: hexToRgba(color, 0.95 - i * 0.14) }}><Package size={22} /></div>
          <div className="p-2"><p className="truncate text-[10px] font-bold text-slate-900">{name}</p><p className="text-[11px] font-extrabold" style={{ color }}>{price}</p></div>
        </div>
      ))}
      <div className="col-span-2 flex items-center gap-2 rounded-2xl bg-slate-50 p-2.5 text-[10px] font-semibold text-slate-600"><ShoppingCart size={13} style={{ color }} /> Free delivery on eligible orders</div>
    </div>
  </>
)

export const SCREENS = { food: FoodScreen, quick: QuickScreen, taxi: TaxiScreen, shop: ShopScreen }

/** `scale` shrinks the whole phone (text included) instead of squeezing it, so it never reflows. */
export default function PhoneMock({ service = 'food', color = '#1A73E8', className = '', scale = 1 }) {
  const Screen = SCREENS[service] || FoodScreen
  const phone = (
    <Frame className="">
      <Screen color={color} />
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-around border-t border-slate-100 bg-white/95 py-2 text-slate-300 backdrop-blur">
        <Clock size={15} /><MapPin size={15} style={{ color }} /><Package size={15} /><Star size={15} />
      </div>
    </Frame>
  )
  if (scale === 1) return <div className={className}>{phone}</div>
  return (
    <div className={className} style={{ width: 290 * scale, height: 576 * scale }}>
      <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: 290 }}>{phone}</div>
    </div>
  )
}
