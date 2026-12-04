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
import { AutomobileAssistanceIllustration } from '@/components/animations/AutomobileAssistanceIllustration';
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
    iconStyle: 'bg-[#E0EDFD] text-[#056CB8]',
  },
  {
    title: 'Cab Services',
    desc: 'Local & outstation cabs',
    icon: Navigation,
    to: '/cabs',
    iconStyle: 'bg-[#E6F6EC] text-[#089949]',
  },
  {
    title: 'Roadside Mechanics',
    desc: 'On-site breakdown repair',
    icon: Wrench,
    to: '/roadside-assistance',
    iconStyle: 'bg-[#FDECEC] text-[#E42527]',
  },
  {
    title: 'Tyre Puncture',
    desc: 'Mobile puncture repair',
    icon: CircleDot,
    to: '/roadside-assistance?problem=tyre_puncture',
    iconStyle: 'bg-[#FFF8CC] text-[#854D0E]',
  },
  {
    title: 'Battery Jump',
    desc: 'Jump-start & replacement',
    icon: BatteryCharging,
    to: '/roadside-assistance?problem=battery_failure',
    iconStyle: 'bg-[#E6F6EC] text-[#089949]',
  },
  {
    title: 'RoadConnect AI',
    desc: 'Instant smart help',
    icon: Sparkles,
    to: '/ai-assistant',
    iconStyle: 'bg-[#E0EDFD] text-[#0067FF]',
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
    <div className="space-y-5 bg-[#F8F9FB] px-4 py-4 text-[#333333]">
      {/* 1. Mobile App Hero + Animated Automobile Assistance */}
      <FadeInUp className="space-y-4">
        <div className="space-y-2.5">
          <h1 className="font-heading text-[26px] font-bold leading-[1.15] tracking-[-0.02em] text-[#010101]">
            {t('hero.headline')}
          </h1>
          <div className="h-[3px] w-10 bg-[#E42527]" />
          <p className="text-[14px] leading-relaxed text-[#5C626E]">{t('hero.subheadline')}</p>
        </div>

        <AutomobileAssistanceIllustration />

        <div className="grid grid-cols-2 gap-2.5">
          <Link to={gatedLink('/explore')} state={gatedState('/explore')}>
            <Button
              size="md"
              variant="primary"
              className="w-full text-[12px] font-bold uppercase tracking-wide"
            >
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
              className="w-full border-[#FAC5C5] bg-[#FDECEC] text-[12px] font-bold text-[#E42527] hover:border-[#E42527]"
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              Roadside Help
            </Button>
          </Link>
        </div>
      </FadeInUp>

      {/* 2. Mobile Search & Location Card */}
      <form
        onSubmit={handleHeroSearch}
        className="space-y-3 rounded-[6px] border border-[#E3E6EC] bg-white p-3.5 shadow-sm"
      >
        <div className="flex items-center justify-between border-b border-[#F0F2F5] pb-2.5">
          <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#5C626E]">
            Your Location
          </span>
        </div>
        <LocationPicker />

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#5C626E]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search mechanics, Innova, puncture..."
            className="w-full rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] py-2.5 pl-9 pr-3 text-xs text-[#010101] focus:border-[#056CB8] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex gap-2">
          <select
            aria-label="Service category"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="flex-1 rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] px-3 py-2 text-xs text-[#010101] focus:border-[#056CB8] focus:outline-none"
          >
            <option value="">All Categories</option>
            <option value="car-rentals">Car Rentals</option>
            <option value="cab-services">Cab Services</option>
            <option value="roadside-assistance">Roadside Assistance</option>
            <option value="repair-shops">Repair Shops</option>
          </select>
          <Button type="submit" variant="primary" size="sm" className="px-4 uppercase tracking-wide">
            Search
          </Button>
        </div>
      </form>

      {/* 3. Mobile 2-Column App Services Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-[16px] font-bold text-[#010101]">Services</h2>
          <Link
            to={gatedLink('/explore')}
            state={gatedState('/explore')}
            className="text-xs font-bold text-[#056CB8]"
          >
            {user ? 'View All →' : 'Sign Up to Explore →'}
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {APP_SERVICES.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                to={gatedLink(item.to)}
                state={gatedState(item.to)}
                className="flex flex-col justify-between rounded-[6px] border border-[#E3E6EC] bg-white p-3.5 shadow-sm transition active:scale-[0.99] hover:border-[#056CB8]"
              >
                <div className={`inline-flex w-fit rounded-[4px] p-2 ${item.iconStyle}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="mt-3">
                  <p className="font-heading text-[13px] font-bold text-[#010101]">{item.title}</p>
                  <p className="mt-0.5 text-[11px] text-[#5C626E]">{item.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. Zoho Yellow RoadConnect One Mobile Banner */}
      <section className="space-y-4 rounded-[6px] bg-[#FED600] p-4 text-[#010101]">
        <div>
          <span className="inline-block rounded-[3px] bg-black/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">
            All-in-One Suite
          </span>
          <h2 className="mt-2 font-heading text-xl font-bold text-[#010101]">
            Continue Your Journey
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#1F1F1F]">
            Switch instantly from breakdown repairs to nearby backup rental cars or cabs.
          </p>
        </div>

        <div className="rounded-[6px] bg-white p-3.5 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#E3E6EC] pb-2.5">
            <span className="text-[11px] font-bold text-[#010101]">
              Madurai → Mettupalayam → Ooty
            </span>
            <div className="inline-flex rounded-[3px] bg-[#F3F5F9] p-0.5 text-[10px] font-bold">
              <button
                type="button"
                onClick={() => setHeroMode('breakdown')}
                className={`rounded-[2px] px-2 py-0.5 ${
                  heroMode === 'breakdown' ? 'bg-[#E42527] text-white' : 'text-[#5C626E]'
                }`}
              >
                Breakdown
              </button>
              <button
                type="button"
                onClick={() => setHeroMode('travel')}
                className={`rounded-[2px] px-2 py-0.5 ${
                  heroMode === 'travel' ? 'bg-[#056CB8] text-white' : 'text-[#5C626E]'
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
              stroke={heroMode === 'breakdown' ? '#E42527' : '#056CB8'}
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="8 6"
              initial={{ strokeDashoffset: 120, opacity: 0.4 }}
              animate={{ strokeDashoffset: 0, opacity: 1 }}
              transition={{ duration: 1.1, ease: 'easeInOut' }}
            />
            <circle cx="20" cy="56" r="5" fill="#056CB8" />
            <circle
              cx="185"
              cy="36"
              r="6"
              fill={heroMode === 'breakdown' ? '#E42527' : '#FED600'}
              stroke="#010101"
              strokeWidth="1.5"
            />
            <circle cx="340" cy="20" r="5" fill="#089949" />
          </svg>

          <p className="text-[11px] text-[#5C626E]">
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
          <Button variant="primary" size="md" className="w-full text-xs font-bold uppercase">
            <Compass className="h-4 w-4" />
            {user ? 'Open Continue Your Journey' : 'Sign Up to Explore'}
          </Button>
        </Link>
      </section>

      {/* 5. Zoho Corporate Blue Trust & Partner Section */}
      <section className="space-y-4 rounded-[6px] bg-[#056CB8] p-4 text-white">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
          <ShieldCheck className="h-4 w-4 text-[#FED600]" />
          Verified & Privacy-First
        </div>
        <h2 className="font-heading text-lg font-bold text-white">
          Built for Real Travel Situations
        </h2>
        <ul className="space-y-2 text-xs text-white/90">
          {[
            'On-site mechanic filtering by vehicle problem',
            'Administrator-verified provider profiles',
            'Direct Call & WhatsApp with zero commission',
          ].map((pt) => (
            <li key={pt} className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FED600]" />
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
        <h2 className="font-heading text-[16px] font-bold text-[#010101]">Quick Answers</h2>
        {FAQS.map((faq, idx) => {
          const isOpen = openFaq === idx;
          return (
            <div
              key={faq.q}
              className="overflow-hidden rounded-[6px] border border-[#E3E6EC] bg-white"
            >
              <button
                type="button"
                onClick={() => setOpenFaq(isOpen ? null : idx)}
                className="flex w-full items-center justify-between px-4 py-3 text-left font-heading text-xs font-semibold text-[#010101]"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[#5C626E] transition-transform ${
                    isOpen ? 'rotate-180 text-[#F0483E]' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="border-t border-[#E3E6EC] px-4 py-3 text-xs leading-relaxed text-[#5C626E]">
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
