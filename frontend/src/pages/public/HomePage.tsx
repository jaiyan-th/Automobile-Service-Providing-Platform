import { motion } from 'framer-motion';
import {
  ArrowRight,
  BatteryCharging,
  Car,
  CheckCircle2,
  ChevronDown,
  CircleDot,
  Compass,
  MessageCircle,
  Navigation,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { FadeInUp } from '@/components/animations/MotionPrimitives';
import { LocationPicker } from '@/components/common/LocationPicker';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';

const APP_SERVICES = [
  {
    title: 'Car Rentals',
    desc: 'Self-drive & chauffeur cars',
    icon: Car,
    to: '/rentals',
    iconStyle: 'bg-[#1F1F1F] text-[#E7FE54]',
  },
  {
    title: 'Cab Services',
    desc: 'Local & outstation cabs',
    icon: Navigation,
    to: '/cabs',
    iconStyle: 'bg-[#E7FE54] text-[#171717]',
  },
  {
    title: 'Roadside Mechanics',
    desc: 'On-site breakdown repair',
    icon: Wrench,
    to: '/roadside-assistance',
    iconStyle: 'bg-red-50 text-red-600',
  },
  {
    title: 'Tyre Puncture',
    desc: 'Mobile puncture repair',
    icon: CircleDot,
    to: '/roadside-assistance?problem=tyre_puncture',
    iconStyle: 'bg-[#F6F8EA] text-[#7C8A1B]',
  },
  {
    title: 'Battery Jump',
    desc: 'Jump-start & replacement',
    icon: BatteryCharging,
    to: '/roadside-assistance?problem=battery_failure',
    iconStyle: 'bg-[#1F1F1F] text-[#E7FE54]',
  },
  {
    title: 'RoadConnect AI',
    desc: 'Instant smart help',
    icon: Sparkles,
    to: '/ai-assistant',
    iconStyle: 'bg-[#E7FE54] text-[#171717]',
  },
];

const FAQS = [
  {
    q: 'How is RoadConnect different from Maps?',
    a: 'Filter mechanics by exact vehicle problem, on-site repair capability, live availability status, and switch to replacement rentals or cabs via Continue Your Journey.',
  },
  {
    q: 'Does RoadConnect handle payments?',
    a: 'No. Connect directly with verified providers via Call or WhatsApp with zero middleman fees.',
  },
  {
    q: 'What if my vehicle cannot be repaired on the spot?',
    a: 'Use Continue Your Journey to find nearby rental cars and cabs from your current location.',
  },
];

export function HomePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [heroMode, setHeroMode] = useState<'travel' | 'breakdown'>('breakdown');

  const gatedLink = (targetPath: string) => (user ? targetPath : '/signup');
  const gatedState = (targetPath: string) =>
    user ? undefined : { from: { pathname: targetPath } };

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (selectedCategory) params.set('category', selectedCategory);
    const target = `/explore?${params.toString()}`;
    if (!user) {
      navigate('/signup', {
        state: { from: { pathname: '/explore', search: `?${params.toString()}` } },
      });
      return;
    }
    navigate(target);
  };

  return (
    <div className="space-y-5 bg-[#F7F8F5] px-4 py-5 text-[#282828]">
      {/* 1. Mobile App Hero (roadconnect.in style) */}
      <FadeInUp className="space-y-4 rounded-2xl border border-[#E3E3E3] bg-[#F6F8EA] p-5 shadow-sm">
        <span className="eyebrow inline-block rounded-full bg-[#E7FE54] px-3 py-1 text-[#171717]">
          India's Travel & Roadside App
        </span>

        <div className="space-y-2">
          <h1 className="font-heading text-[28px] font-extrabold leading-[1.12] tracking-[-0.025em] text-[#171717]">
            {t('hero.headline')}
          </h1>
          <p className="text-[14px] leading-relaxed text-[#636363]">{t('hero.subheadline')}</p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <Link to={gatedLink('/explore')} state={gatedState('/explore')}>
            <Button size="md" variant="primary" className="w-full text-[12px]">
              {user ? 'Explore Nearby' : 'Sign Up'}
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
          <Link
            to={gatedLink('/roadside-assistance')}
            state={gatedState('/roadside-assistance')}
          >
            <Button
              size="md"
              variant="outline"
              className="w-full border-[#B9B9B9] bg-white text-[12px] text-[#171717]"
            >
              <ShieldAlert className="h-3.5 w-3.5 text-red-600" />
              Roadside Help
            </Button>
          </Link>
        </div>
      </FadeInUp>

      {/* 2. Mobile Search & Location Card */}
      <form
        onSubmit={handleHeroSearch}
        className="space-y-3 rounded-2xl border border-[#E3E3E3] bg-white p-4 shadow-sm"
      >
        <div className="flex items-center justify-between border-b border-[#E3E3E3] pb-2">
          <span className="eyebrow text-[#757575]">Your Location</span>
        </div>
        <LocationPicker />

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#757575]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search mechanics, Innova, puncture..."
            className="w-full rounded-xl border border-[#E3E3E3] bg-[#F7F8F5] py-2.5 pl-9 pr-3 text-xs text-[#171717] focus:border-[#1F1F1F] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex gap-2">
          <select
            aria-label="Service category"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="flex-1 rounded-xl border border-[#E3E3E3] bg-[#F7F8F5] px-3 py-2 text-xs text-[#171717] focus:border-[#1F1F1F] focus:outline-none"
          >
            <option value="">All Categories</option>
            <option value="car-rentals">Car Rentals</option>
            <option value="cab-services">Cab Services</option>
            <option value="roadside-assistance">Roadside Assistance</option>
            <option value="repair-shops">Repair Shops</option>
          </select>
          <Button type="submit" variant="primary" size="sm" className="px-4">
            Search
          </Button>
        </div>
      </form>

      {/* 3. Mobile 2-Column App Services Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-[17px] font-bold text-[#171717]">Services</h2>
          <Link
            to={gatedLink('/explore')}
            state={gatedState('/explore')}
            className="font-poppins text-xs font-semibold text-[#7C8A1B] hover:underline"
          >
            {user ? 'View All →' : 'Sign Up to Explore →'}
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {APP_SERVICES.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                to={gatedLink(item.to)}
                state={gatedState(item.to)}
                className="flex flex-col justify-between rounded-2xl border border-[#E3E3E3] bg-white p-3.5 shadow-sm transition active:scale-[0.98] hover:border-[#1F1F1F]"
              >
                <div className={`inline-flex w-fit rounded-xl p-2.5 ${item.iconStyle}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="mt-3">
                  <p className="font-heading text-[14px] font-bold text-[#171717]">{item.title}</p>
                  <p className="mt-0.5 text-[11px] text-[#636363]">{item.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. Volt Accent Continue Your Journey Card */}
      <section className="space-y-4 rounded-2xl border border-[#7C8A1B]/25 bg-[#E7FE54] p-4 text-[#171717]">
        <div>
          <span className="eyebrow inline-block rounded-full bg-[#1F1F1F] px-2.5 py-0.5 text-[#E7FE54]">
            All-in-One Suite
          </span>
          <h2 className="mt-2 font-heading text-xl font-extrabold text-[#171717]">
            Continue Your Journey
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#282828]">
            Switch instantly from breakdown repairs to nearby backup rental cars or cabs.
          </p>
        </div>

        <div className="rounded-xl border border-[#E3E3E3] bg-white p-3.5 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#E3E3E3] pb-2.5">
            <span className="text-[11px] font-bold text-[#171717]">
              Madurai → Mettupalayam → Ooty
            </span>
            <div className="inline-flex rounded-lg bg-[#F7F8F5] p-0.5 text-[10px] font-bold">
              <button
                type="button"
                onClick={() => setHeroMode('breakdown')}
                className={`rounded-md px-2 py-0.5 ${
                  heroMode === 'breakdown' ? 'bg-red-600 text-white' : 'text-[#636363]'
                }`}
              >
                Breakdown
              </button>
              <button
                type="button"
                onClick={() => setHeroMode('travel')}
                className={`rounded-md px-2 py-0.5 ${
                  heroMode === 'travel' ? 'bg-[#1F1F1F] text-[#E7FE54]' : 'text-[#636363]'
                }`}
              >
                Rentals
              </button>
            </div>
          </div>

          <svg viewBox="0 0 360 72" className="my-2.5 w-full" aria-hidden="true">
            <motion.path
              d="M 20 56 Q 110 12 185 36 T 340 20"
              fill="none"
              stroke={heroMode === 'breakdown' ? '#DC2626' : '#1F1F1F'}
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="8 6"
              initial={{ strokeDashoffset: 120, opacity: 0.4 }}
              animate={{ strokeDashoffset: 0, opacity: 1 }}
              transition={{ duration: 1.1, ease: 'easeInOut' }}
            />
            <circle cx="20" cy="56" r="5" fill="#1F1F1F" />
            <circle
              cx="185"
              cy="36"
              r="6"
              fill={heroMode === 'breakdown' ? '#DC2626' : '#E7FE54'}
              stroke="#171717"
              strokeWidth="1.5"
            />
            <circle cx="340" cy="20" r="5" fill="#7C8A1B" />
          </svg>

          <p className="text-[11px] text-[#636363]">
            {heroMode === 'breakdown'
              ? 'On-site mobile mechanics available or switch to backup cabs instantly.'
              : 'Compare verified 5 & 7-seater rentals and contact directly via Call/WhatsApp.'}
          </p>
        </div>

        <Link
          to={gatedLink('/continue-journey')}
          state={gatedState('/continue-journey')}
          className="block"
        >
          <Button variant="primary" size="md" className="w-full text-xs">
            <Compass className="h-4 w-4" />
            {user ? 'Open Continue Your Journey' : 'Sign Up to Explore'}
          </Button>
        </Link>
      </section>

      {/* 5. Dark Obsidian Trust & Partner Section (#09090B) */}
      <section className="space-y-4 rounded-2xl border border-[#18181B] bg-[#09090B] p-5 text-white">
        <div className="eyebrow flex items-center gap-2 text-[#E7FE54]">
          <ShieldCheck className="h-4 w-4" />
          Verified & Privacy-First
        </div>
        <h2 className="font-heading text-lg font-bold text-white">
          Built for Real Travel Situations
        </h2>
        <ul className="space-y-2 text-xs text-[#A5A5A5]">
          {[
            'On-site mechanic filtering by vehicle problem',
            'Administrator-verified provider profiles',
            'Direct Call & WhatsApp with zero commission',
          ].map((pt) => (
            <li key={pt} className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E7FE54]" />
              <span>{pt}</span>
            </li>
          ))}
        </ul>
        <Link to="/signup?role=provider" className="block pt-1">
          <Button variant="yellow" size="md" className="w-full text-xs font-bold">
            <MessageCircle className="h-4 w-4" />
            Become a Service Partner
          </Button>
        </Link>
      </section>

      {/* 6. Compact Mobile FAQ Accordion */}
      <section className="space-y-2.5 pb-2">
        <h2 className="font-heading text-[16px] font-bold text-[#171717]">Quick Answers</h2>
        {FAQS.map((faq, idx) => {
          const isOpen = openFaq === idx;
          return (
            <div
              key={faq.q}
              className="overflow-hidden rounded-2xl border border-[#E3E3E3] bg-white"
            >
              <button
                type="button"
                onClick={() => setOpenFaq(isOpen ? null : idx)}
                className="flex w-full items-center justify-between px-4 py-3 text-left font-heading text-xs font-semibold text-[#171717]"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[#636363] transition-transform ${
                    isOpen ? 'rotate-180 text-[#171717]' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="border-t border-[#E3E3E3] px-4 py-3 text-xs leading-relaxed text-[#636363]">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </section>
    </div>
  );
}
