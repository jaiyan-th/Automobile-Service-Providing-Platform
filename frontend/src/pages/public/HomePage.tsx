import { motion } from 'framer-motion';
import {
  ArrowRight,
  BatteryCharging,
  Car,
  CheckCircle2,
  ChevronDown,
  CircleDot,
  Compass,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { FadeInUp, StaggerContainer, StaggerItem } from '@/components/animations/MotionPrimitives';
import { LocationPicker } from '@/components/common/LocationPicker';
import { Button } from '@/components/ui/Button';

const SERVICE_CARDS = [
  {
    title: 'Car Rentals',
    desc: 'Self-drive and chauffeur-driven hatchbacks, sedans, SUVs, and MPVs from local agencies.',
    icon: Car,
    to: '/rentals',
    color: 'bg-blue-50 text-brand-blue',
    accent: 'hover:border-blue-300',
  },
  {
    title: 'Cab Services',
    desc: 'Trusted local and outstation cab providers for airport drops and hill-station trips.',
    icon: Navigation,
    to: '/cabs',
    color: 'bg-teal-50 text-brand-teal',
    accent: 'hover:border-teal-300',
  },
  {
    title: 'Nearby Mechanics',
    desc: 'Verified automobile repair shops and mobile mechanics around your route.',
    icon: Wrench,
    to: '/explore?category=roadside-assistance',
    color: 'bg-slate-100 text-brand-navy',
    accent: 'hover:border-slate-300',
  },
  {
    title: 'Tyre Puncture Assistance',
    desc: 'Filter mechanics who provide on-site puncture and wheel assistance at your location.',
    icon: CircleDot,
    to: '/roadside-assistance?problem=tyre_puncture',
    color: 'bg-amber-50 text-amber-700',
    accent: 'hover:border-amber-300',
  },
  {
    title: 'Battery Assistance',
    desc: 'Jump-start and battery replacement support when your vehicle refuses to crank.',
    icon: BatteryCharging,
    to: '/roadside-assistance?problem=battery_failure',
    color: 'bg-emerald-50 text-emerald-700',
    accent: 'hover:border-emerald-300',
  },
  {
    title: 'Engine Breakdown',
    desc: 'Connect with mechanics for overheating, starting issues, or recovery towing.',
    icon: ShieldAlert,
    to: '/roadside-assistance?problem=engine_breakdown',
    color: 'bg-red-50 text-brand-emergency',
    accent: 'hover:border-red-300',
  },
];

const QUICK_TAGS = [
  { label: 'Tyre Puncture', to: '/roadside-assistance?problem=tyre_puncture' },
  { label: 'Battery Help', to: '/roadside-assistance?problem=battery_failure' },
  { label: '7-Seater Rental', to: '/rentals' },
  { label: 'Outstation Cab', to: '/cabs' },
  { label: 'Ask RoadConnect AI', to: '/ai-assistant' },
];

const FAQS = [
  {
    q: 'How is RoadConnect different from Google Maps?',
    a: 'RoadConnect focuses specifically on transportation and roadside breakdowns. You can filter mechanics by exact vehicle problem, on-site repair capability, live provider availability status, and immediately switch to replacement rentals or cabs via Continue Your Journey.',
  },
  {
    q: 'Does RoadConnect handle online payments or automatic bookings?',
    a: 'No. RoadConnect connects you directly with verified local providers via Phone Call or WhatsApp. Pricing, availability confirmation, and payments are handled directly between you and the provider.',
  },
  {
    q: 'What does "Verified Provider" mean?',
    a: 'Verified providers have submitted their business contact details and identity/registration documents for administrator review before their listing is approved for public discovery.',
  },
  {
    q: 'What if my vehicle cannot be repaired on the spot?',
    a: 'Use the Continue Your Journey feature to discover nearby car rental agencies and cab services from your current location so your family or group can complete the trip.',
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
    navigate(`/explore?${params.toString()}`);
  };

  return (
    <div className="overflow-x-hidden bg-[#F8FAFC]">
      {/* Creative Professional Light Hero */}
      <section className="relative border-b border-slate-200/80 bg-gradient-to-b from-white via-slate-50/80 to-blue-50/50 text-slate-900">
        <div className="bg-grid-light pointer-events-none absolute inset-0 opacity-45" />
        <div className="pointer-events-none absolute -top-24 right-10 h-72 w-72 rounded-full bg-blue-200/30 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-10 h-64 w-64 rounded-full bg-teal-200/25 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
          <FadeInUp className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-brand-blue shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              {t('hero.badge')}
            </div>

            <h1 className="font-heading text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl">
              {t('hero.headline')}
            </h1>

            <p className="max-w-2xl text-base text-slate-600 sm:text-lg leading-relaxed">
              {t('hero.subheadline')}
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link to="/explore">
                <Button size="lg" variant="primary">
                  <Compass className="h-5 w-5" />
                  {t('hero.ctaPrimary')}
                </Button>
              </Link>
              <Link to="/roadside-assistance">
                <Button size="lg" variant="danger">
                  <ShieldAlert className="h-5 w-5" />
                  {t('hero.ctaSecondary')}
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2">
              <span className="text-xs font-medium text-slate-500">Quick access:</span>
              {QUICK_TAGS.map((tag) => (
                <Link
                  key={tag.label}
                  to={tag.to}
                  className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 shadow-sm transition hover:border-brand-blue hover:text-brand-blue"
                >
                  {tag.label}
                </Link>
              ))}
            </div>
          </FadeInUp>

          {/* Interactive Scenario Preview Card */}
          <FadeInUp delay={0.12} className="lg:col-span-5">
            <div className="relative rounded-3xl border border-slate-200 bg-white/95 p-6 shadow-xl shadow-slate-200/70 backdrop-blur">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-teal">
                    Interactive Corridor Preview
                  </p>
                  <p className="font-heading text-base font-bold text-slate-900">
                    Madurai → Mettupalayam → Ooty
                  </p>
                </div>
                <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setHeroMode('breakdown')}
                    className={`rounded-lg px-2.5 py-1 transition ${
                      heroMode === 'breakdown'
                        ? 'bg-white text-brand-emergency shadow-sm'
                        : 'text-slate-500'
                    }`}
                  >
                    Breakdown
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroMode('travel')}
                    className={`rounded-lg px-2.5 py-1 transition ${
                      heroMode === 'travel' ? 'bg-white text-brand-blue shadow-sm' : 'text-slate-500'
                    }`}
                  >
                    Rentals & Cabs
                  </button>
                </div>
              </div>

              <svg viewBox="0 0 360 95" className="my-4 w-full" aria-hidden="true">
                <motion.path
                  d="M 20 75 Q 110 15 185 48 T 340 24"
                  fill="none"
                  stroke={heroMode === 'breakdown' ? '#DC2626' : '#0D9488'}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray="8 6"
                  initial={{ strokeDashoffset: 120, opacity: 0.4 }}
                  animate={{ strokeDashoffset: 0, opacity: 1 }}
                  transition={{ duration: 1.1, ease: 'easeInOut' }}
                />
                <circle cx="20" cy="75" r="6" fill="#2563EB" />
                <circle cx="185" cy="48" r="7" fill={heroMode === 'breakdown' ? '#DC2626' : '#F59E0B'} />
                <circle cx="340" cy="24" r="6" fill="#16A34A" />
              </svg>

              {heroMode === 'breakdown' ? (
                <div className="space-y-2.5 rounded-2xl border border-red-100 bg-red-50/60 p-3.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">
                      Issue: Tyre Puncture near Mettupalayam
                    </span>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                      On-Site Available
                    </span>
                  </div>
                  <p className="text-slate-600">
                    Connect with verified mobile mechanics or switch to replacement cabs via{' '}
                    <span className="font-semibold text-brand-teal">Continue Your Journey</span>.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5 rounded-2xl border border-blue-100 bg-blue-50/60 p-3.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">
                      7-Seater MPV & Local Cab Discovery
                    </span>
                    <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-semibold text-brand-blue">
                      Verified Agencies
                    </span>
                  </div>
                  <p className="text-slate-600">
                    Compare self-drive or chauffeur-driven vehicles and enquire directly via Call or
                    WhatsApp.
                  </p>
                </div>
              )}

              <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px] font-semibold text-slate-700">
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-2.5">
                  <Car className="mx-auto mb-1 h-4 w-4 text-brand-blue" />
                  <span>Car Rentals</span>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-2.5">
                  <Wrench className="mx-auto mb-1 h-4 w-4 text-amber-600" />
                  <span>On-Site Repair</span>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-2.5">
                  <Navigation className="mx-auto mb-1 h-4 w-4 text-brand-teal" />
                  <span>Backup Cabs</span>
                </div>
              </div>
            </div>
          </FadeInUp>
        </div>
      </section>

      {/* Location & Quick Search Bar */}
      <section className="relative z-10 mx-auto -mt-8 max-w-5xl px-4 sm:px-6">
        <form
          onSubmit={handleHeroSearch}
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xl shadow-slate-200/60 sm:p-6"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-brand-muted">
              1. Set your location
            </span>
            <LocationPicker />
          </div>

          <div className="grid gap-3 sm:grid-cols-12">
            <div className="relative sm:col-span-6">
              <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-brand-muted" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search mechanics, Innova rental, tyre puncture..."
                className="w-full rounded-xl border border-brand-border bg-slate-50 py-2.5 pl-10 pr-4 text-sm focus:border-brand-blue focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-4">
              <select
                aria-label="Service category"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full rounded-xl border border-brand-border bg-slate-50 px-3.5 py-2.5 text-sm focus:border-brand-blue focus:bg-white focus:outline-none"
              >
                <option value="">All Service Categories</option>
                <option value="car-rentals">Car Rentals</option>
                <option value="cab-services">Cab Services</option>
                <option value="roadside-assistance">Roadside Assistance</option>
                <option value="repair-shops">Automobile Repair Shops</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <Button type="submit" className="h-full w-full">
                Search
              </Button>
            </div>
          </div>
        </form>
      </section>

      {/* Service Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-10 text-center">
          <h2 className="font-heading text-2xl font-bold text-slate-900 sm:text-3xl">
            Everything you need for a smoother journey
          </h2>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Specialized vehicle discovery and problem-specific roadside support in one place.
          </p>
        </div>

        <StaggerContainer className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <StaggerItem key={card.title}>
                <Link
                  to={card.to}
                  className={`flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md ${card.accent}`}
                >
                  <div>
                    <div className={`inline-flex rounded-xl p-3 ${card.color}`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-4 font-heading text-lg font-bold text-slate-900">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600">{card.desc}</p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-blue">
                    Explore <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </section>

      {/* How It Works */}
      <section className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-center font-heading text-2xl font-bold text-slate-900 sm:text-3xl">
            How RoadConnect Works
          </h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { step: '01', title: 'Choose Location', desc: 'Use GPS or pick your city along your travel route.', icon: MapPin },
              { step: '02', title: 'Select Service', desc: 'Pick car rentals, cabs, or your exact vehicle breakdown issue.', icon: Wrench },
              { step: '03', title: 'Compare Verified Providers', desc: 'Check availability status, on-site capability, and real reviews.', icon: ShieldCheck },
              { step: '04', title: 'Call or WhatsApp Directly', desc: 'Connect instantly with no middleman fees or delays.', icon: Phone },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
                  <div className="flex items-center justify-between">
                    <span className="font-heading text-2xl font-extrabold text-brand-blue/30">
                      {item.step}
                    </span>
                    <Icon className="h-5 w-5 text-brand-teal" />
                  </div>
                  <h3 className="mt-3 font-heading text-base font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why RoadConnect & Emergency CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <h2 className="font-heading text-2xl font-bold text-slate-900">
              Built for Real Travel Situations
            </h2>
            <ul className="mt-6 space-y-3.5 text-sm text-slate-700">
              {[
                'Doorstep & on-site roadside mechanic filtering',
                'Manual availability status (Available, Busy, Unavailable) with freshness timestamps',
                'Problem-specific search: tyre puncture, battery, engine, starting issue, towing',
                'Administrator-verified local provider profiles',
                'Continue Your Journey: seamless switch to rentals or cabs if repair takes time',
                'RoadConnect AI assistant grounded in live database listings',
              ].map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-teal" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-red-200 bg-gradient-to-br from-red-50 via-white to-rose-50 p-8 text-slate-900 shadow-sm">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-100/70 px-3 py-1 text-xs font-semibold text-red-700">
                <ShieldAlert className="h-4 w-4" />
                Roadside Breakdown Support
              </div>
              <h2 className="mt-4 font-heading text-2xl font-bold text-slate-900 sm:text-3xl">
                Stranded on the road?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Select your vehicle problem, share your location with explicit consent, and contact
                nearby on-site mechanics directly via phone or WhatsApp.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/roadside-assistance">
                <Button variant="danger" size="lg">
                  Find Roadside Help Now
                </Button>
              </Link>
              <Link to="/continue-journey">
                <Button variant="outline" size="lg">
                  Continue Your Journey
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Become a Partner */}
      <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-blue-200/70 bg-gradient-to-r from-blue-50 via-white to-teal-50 p-8 shadow-sm lg:flex-row lg:items-center">
          <div>
            <h2 className="font-heading text-2xl font-bold text-slate-900">
              Own a car rental agency, cab service, or repair workshop?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Register as a RoadConnect Partner, get verified, and receive direct customer calls and
              WhatsApp enquiries.
            </p>
          </div>
          <Link to="/signup?role=provider">
            <Button variant="teal" size="lg">
              <MessageCircle className="h-5 w-5" />
              Become a Partner
            </Button>
          </Link>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <h2 className="text-center font-heading text-2xl font-bold text-slate-900">
          Frequently Asked Questions
        </h2>
        <div className="mt-8 space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={faq.q}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between px-5 py-4 text-left font-heading text-sm font-semibold text-slate-900"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-slate-100 px-5 py-4 text-sm text-slate-600">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
