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

const APP_SERVICES = [
  {
    title: 'Car Rentals',
    desc: 'Self-drive & chauffeur-driven vehicles from verified local agencies.',
    icon: Car,
    to: '/rentals',
    iconStyle: 'bg-[#EBF5FF] text-[#056CB8]',
  },
  {
    title: 'Cab Services',
    desc: 'Local city rides & outstation cabs with direct fare confirmation.',
    icon: Navigation,
    to: '/cabs',
    iconStyle: 'bg-[#ECFDF3] text-[#089949]',
  },
  {
    title: 'Roadside Mechanics',
    desc: 'On-site breakdown repair matched to your exact vehicle issue.',
    icon: Wrench,
    to: '/roadside-assistance',
    iconStyle: 'bg-[#FDECEC] text-[#E42527]',
  },
  {
    title: 'Tyre Puncture',
    desc: 'Mobile puncture & spare wheel assistance wherever you are.',
    icon: CircleDot,
    to: '/roadside-assistance?problem=tyre_puncture',
    iconStyle: 'bg-[#EBF5FF] text-[#056CB8]',
  },
  {
    title: 'Battery Jump',
    desc: 'Quick jump-start & battery replacement support on the road.',
    icon: BatteryCharging,
    to: '/roadside-assistance?problem=battery_failure',
    iconStyle: 'bg-[#FEF9C3] text-[#854D0E]',
  },
  {
    title: 'RoadConnect AI',
    desc: 'Instant smart recommendations grounded in verified listings.',
    icon: Sparkles,
    to: '/ai-assistant',
    iconStyle: 'bg-[#EBF5FF] text-[#056CB8]',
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
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [heroMode, setHeroMode] = useState<'travel' | 'breakdown'>('breakdown');

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (selectedCategory) params.set('category', selectedCategory);
    const query = params.toString();
    navigate(query ? `/explore?${query}` : '/explore');
  };

  return (
    <div className="w-full text-[#0F172A]">
      {/* Band 1: Full-Viewport Zoho-Style Hero Section */}
      <section className="flex w-full items-center border-b border-[#E3E6EC] bg-gradient-to-b from-[#F4F8FD] via-[#F8FAFD] to-white lg:min-h-[calc(100vh-72px)]">
        <div className="mx-auto grid w-full grid-cols-1 gap-10 px-4 py-10 sm:px-8 lg:grid-cols-12 lg:items-center lg:gap-16 lg:px-14 lg:py-20 xl:px-20">
          <FadeInUp className="space-y-7 lg:col-span-7">
            <span className="eyebrow inline-flex items-center gap-2 rounded-full border border-[#BFDBFE] bg-[#EBF5FF] px-4 py-1.5 text-xs text-[#056CB8]">
              India's Travel &amp; Roadside Platform
            </span>

            <div className="space-y-4">
              <h1 className="font-heading text-3xl font-extrabold leading-[1.1] tracking-[-0.025em] text-[#010101] sm:text-5xl lg:text-[56px]">
                {t('hero.headline')}
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-[#475569] sm:text-lg lg:text-[19px]">
                {t('hero.subheadline')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link to="/explore">
                <Button size="lg" variant="primary" className="w-full px-7 py-3.5 text-base sm:w-auto">
                  Explore Nearby
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/roadside-assistance">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full border-[#FAC5C5] bg-white px-7 py-3.5 text-base text-[#E42527] hover:border-[#E42527] hover:bg-[#FDECEC] sm:w-auto"
                >
                  <ShieldAlert className="h-4 w-4 text-[#E42527]" />
                  Roadside Help
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-[#E3E6EC] pt-6 text-sm font-medium text-[#475569]">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#089949]" />
                Verified Local Providers
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#089949]" />
                Direct Call &amp; WhatsApp
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#089949]" />
                Zero Commission Fees
              </span>
            </div>
          </FadeInUp>

          {/* Search & Location Panel */}
          <form
            onSubmit={handleHeroSearch}
            className="space-y-5 rounded-[12px] border border-[#E3E6EC] bg-white p-6 shadow-[0_14px_40px_rgba(15,23,42,0.08)] sm:p-8 lg:col-span-5"
          >
            <div className="flex items-center justify-between border-b border-[#E3E6EC] pb-4">
              <div>
                <span className="eyebrow text-[#056CB8]">Quick Discovery</span>
                <h2 className="mt-1 font-heading text-xl font-bold text-[#010101]">
                  Find Services Near Your Route
                </h2>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-[#334155]">Your Location</label>
              <LocationPicker />
            </div>

            <div className="space-y-2">
              <label htmlFor="hero-search" className="text-sm font-semibold text-[#334155]">
                What do you need?
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#64748B]" />
                <input
                  id="hero-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search mechanics, Innova, tyre puncture..."
                  className="w-full rounded-[6px] border border-[#D5DCE6] bg-[#F8F9FB] py-3 pl-10 pr-4 text-sm text-[#0F172A] focus:border-[#056CB8] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <select
                aria-label="Service category"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="flex-1 rounded-[6px] border border-[#D5DCE6] bg-[#F8F9FB] px-3.5 py-3 text-sm text-[#0F172A] focus:border-[#056CB8] focus:bg-white focus:outline-none"
              >
                <option value="">All Categories</option>
                <option value="car-rentals">Car Rentals</option>
                <option value="cab-services">Cab Services</option>
                <option value="roadside-assistance">Roadside Assistance</option>
                <option value="repair-shops">Repair Shops</option>
              </select>
              <Button type="submit" variant="primary" size="lg" className="px-8">
                Search
              </Button>
            </div>
          </form>
        </div>
      </section>

      {/* Band 2: Full-Width Services Directory (Spacious 3x2 Desktop Grid) */}
      <section className="w-full bg-white py-14 lg:py-24">
        <div className="mx-auto w-full space-y-8 px-4 sm:px-8 lg:px-14 xl:px-20">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E3E6EC] pb-5">
            <div>
              <span className="eyebrow text-[#056CB8]">All-in-One Travel Suite</span>
              <h2 className="mt-1.5 font-heading text-2xl font-bold text-[#010101] sm:text-3xl lg:text-4xl">
                Services Built for Every Journey
              </h2>
            </div>
            <Link
              to="/explore"
              className="font-poppins text-sm font-semibold text-[#056CB8] hover:underline"
            >
              View All Services →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {APP_SERVICES.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.title}
                  to={item.to}
                  className="group flex flex-col justify-between rounded-[10px] border border-[#E3E6EC] bg-white p-6 transition-all duration-150 hover:border-[#056CB8] hover:shadow-lg lg:p-7"
                >
                  <div>
                    <div className={`inline-flex w-fit rounded-[10px] p-3.5 ${item.iconStyle}`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <p className="mt-5 font-heading text-lg font-bold text-[#010101] group-hover:text-[#056CB8] lg:text-xl">
                      {item.title}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-[#5C626E]">{item.desc}</p>
                  </div>
                  <span className="mt-6 inline-flex items-center gap-1.5 font-poppins text-xs font-semibold text-[#056CB8] transition-transform group-hover:translate-x-0.5 sm:text-sm">
                    Open Service <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Band 3: Full-Width Continue Your Journey Feature Band */}
      <section className="w-full border-y border-[#E3E6EC] bg-[#F8F9FB] py-14 lg:py-24">
        <div className="mx-auto grid w-full grid-cols-1 gap-10 px-4 sm:px-8 md:grid-cols-12 md:items-center lg:gap-16 lg:px-14 xl:px-20">
          <div className="space-y-5 md:col-span-5">
            <span className="eyebrow inline-block rounded-full border border-[#BFDBFE] bg-[#EBF5FF] px-3.5 py-1 text-[#056CB8]">
              Trip Continuity
            </span>
            <h2 className="font-heading text-2xl font-extrabold text-[#010101] sm:text-3xl lg:text-4xl">
              Continue Your Journey Without Delays
            </h2>
            <p className="text-sm leading-relaxed text-[#475569] sm:text-base lg:text-lg">
              If your vehicle breaks down mid-trip and needs workshop time, switch seamlessly from
              on-site mechanic support to nearby backup rental cars or cabs.
            </p>
            <div className="pt-2">
              <Link to="/continue-journey" className="inline-block w-full sm:w-auto">
                <Button variant="primary" size="lg" className="w-full sm:w-auto">
                  <Compass className="h-4 w-4" />
                  Open Continue Your Journey
                </Button>
              </Link>
            </div>
          </div>

          <div className="rounded-[12px] border border-[#E3E6EC] bg-white p-6 shadow-sm md:col-span-7 lg:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E3E6EC] pb-4">
              <span className="text-sm font-bold text-[#010101] sm:text-base">
                Madurai → Mettupalayam → Ooty
              </span>
              <div className="inline-flex rounded-[6px] border border-[#E3E6EC] bg-[#F8F9FB] p-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setHeroMode('breakdown')}
                  className={`rounded-[4px] px-3.5 py-1.5 transition ${
                    heroMode === 'breakdown'
                      ? 'bg-[#E42527] text-white'
                      : 'text-[#5C626E] hover:text-[#0F172A]'
                  }`}
                >
                  Breakdown
                </button>
                <button
                  type="button"
                  onClick={() => setHeroMode('travel')}
                  className={`rounded-[4px] px-3.5 py-1.5 transition ${
                    heroMode === 'travel'
                      ? 'bg-[#056CB8] text-white'
                      : 'text-[#5C626E] hover:text-[#0F172A]'
                  }`}
                >
                  Rentals
                </button>
              </div>
            </div>

            <svg viewBox="0 0 360 72" className="my-6 w-full" aria-hidden="true">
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
              <circle cx="20" cy="56" r="5" fill="#0F172A" />
              <circle
                cx="185"
                cy="36"
                r="6"
                fill={heroMode === 'breakdown' ? '#E42527' : '#056CB8'}
                stroke="#FFFFFF"
                strokeWidth="2"
              />
              <circle cx="340" cy="20" r="5" fill="#089949" />
            </svg>

            <p className="text-sm text-[#475569] sm:text-base">
              {heroMode === 'breakdown'
                ? 'On-site mobile mechanics available or switch to backup cabs instantly.'
                : 'Compare verified 5 & 7-seater rentals and contact directly via Call or WhatsApp.'}
            </p>
          </div>
        </div>
      </section>

      {/* Band 4: Full-Width Trust & FAQ Section */}
      <section className="w-full bg-white py-14 lg:py-24">
        <div className="mx-auto grid w-full grid-cols-1 gap-10 px-4 sm:px-8 lg:grid-cols-12 lg:items-start lg:gap-14 lg:px-14 xl:px-20">
          {/* Dark Enterprise Trust & Partner Card */}
          <div className="space-y-5 rounded-[12px] border border-[#1E293B] bg-[#0B1320] p-7 text-white lg:col-span-5 lg:p-10">
            <div className="eyebrow flex items-center gap-2 text-[#38BDF8]">
              <ShieldCheck className="h-4 w-4" />
              Verified &amp; Privacy-First
            </div>
            <h2 className="font-heading text-2xl font-bold text-white lg:text-3xl">
              Built for Real Travel Situations
            </h2>
            <ul className="space-y-3 text-sm text-[#CBD5E1] sm:text-base">
              {[
                'On-site mechanic filtering by vehicle problem',
                'Administrator-verified provider profiles',
                'Direct Call & WhatsApp with zero commission',
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#089949]" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
            <Link to="/signup?role=provider" className="block pt-3">
              <Button variant="primary" size="lg" className="w-full">
                <MessageCircle className="h-4 w-4" />
                Become a Service Partner
              </Button>
            </Link>
          </div>

          {/* FAQ Accordion */}
          <div className="space-y-5 lg:col-span-7">
            <div>
              <span className="eyebrow text-[#056CB8]">Support</span>
              <h2 className="mt-1.5 font-heading text-2xl font-bold text-[#010101] lg:text-3xl">
                Frequently Asked Questions
              </h2>
            </div>

            <div className="space-y-3">
              {FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={faq.q}
                    className="overflow-hidden rounded-[10px] border border-[#E3E6EC] bg-white"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between px-6 py-4 text-left font-heading text-sm font-semibold text-[#010101] hover:bg-[#F8F9FB] sm:text-base"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-[#64748B] transition-transform ${
                          isOpen ? 'rotate-180 text-[#056CB8]' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-[#E3E6EC] bg-[#F8F9FB] px-6 py-4 text-sm leading-relaxed text-[#475569] sm:text-base">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
