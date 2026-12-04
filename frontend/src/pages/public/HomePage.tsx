import { motion } from 'framer-motion';
import {
  ArrowRight,
  BatteryCharging,
  Car,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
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
import { useAuthStore } from '@/store/authStore';

type ServiceTab = 'all' | 'roadside' | 'rentals' | 'cabs';

const FEATURED_APPS = [
  {
    title: 'Car Rentals',
    desc: 'Self-drive & chauffeur-driven vehicles from verified local agencies.',
    to: '/rentals',
    icon: Car,
    iconBg: 'bg-[#056CB8] text-white',
  },
  {
    title: 'Cab Services',
    desc: 'Trusted local and outstation cabs for airport & hill-station drops.',
    to: '/cabs',
    icon: Navigation,
    iconBg: 'bg-[#089949] text-white',
  },
  {
    title: 'Roadside Mechanics',
    desc: 'Filter on-site mechanics for puncture, battery & engine support.',
    to: '/roadside-assistance',
    icon: Wrench,
    iconBg: 'bg-[#E42527] text-white',
  },
  {
    title: 'Continue Your Journey',
    desc: 'Instant backup rental cars and cabs when repairs take time.',
    to: '/continue-journey',
    icon: Compass,
    iconBg: 'bg-[#FED600] text-[#010101]',
  },
  {
    title: 'RoadConnect AI',
    desc: 'Smart trip & breakdown recommendations grounded in live listings.',
    to: '/ai-assistant',
    icon: Sparkles,
    iconBg: 'bg-[#0067FF] text-white',
  },
];

const SERVICE_CARDS = [
  {
    title: 'Car Rentals',
    desc: 'Self-drive and chauffeur-driven hatchbacks, sedans, SUVs, and MPVs from local agencies.',
    icon: Car,
    to: '/rentals',
    category: 'rentals' as const,
    iconStyle: 'bg-[#E0EDFD] text-[#056CB8]',
  },
  {
    title: 'Cab Services',
    desc: 'Trusted local and outstation cab providers for airport drops and hill-station trips.',
    icon: Navigation,
    to: '/cabs',
    category: 'cabs' as const,
    iconStyle: 'bg-[#E6F6EC] text-[#089949]',
  },
  {
    title: 'Nearby Mechanics',
    desc: 'Verified automobile repair shops and mobile mechanics around your route.',
    icon: Wrench,
    to: '/explore?category=roadside-assistance',
    category: 'roadside' as const,
    iconStyle: 'bg-[#F3F5F9] text-[#010101]',
  },
  {
    title: 'Tyre Puncture Assistance',
    desc: 'Filter mechanics who provide on-site puncture and wheel assistance at your location.',
    icon: CircleDot,
    to: '/roadside-assistance?problem=tyre_puncture',
    category: 'roadside' as const,
    iconStyle: 'bg-[#FFF8CC] text-[#854D0E]',
  },
  {
    title: 'Battery Assistance',
    desc: 'Jump-start and battery replacement support when your vehicle refuses to crank.',
    icon: BatteryCharging,
    to: '/roadside-assistance?problem=battery_failure',
    category: 'roadside' as const,
    iconStyle: 'bg-[#E6F6EC] text-[#089949]',
  },
  {
    title: 'Engine Breakdown',
    desc: 'Connect with mechanics for overheating, starting issues, or recovery towing.',
    icon: ShieldAlert,
    to: '/roadside-assistance?problem=engine_breakdown',
    category: 'roadside' as const,
    iconStyle: 'bg-[#FDECEC] text-[#E42527]',
  },
];

const CORRIDOR_HUBS = ['Chennai', 'Coimbatore', 'Mettupalayam', 'Ooty', 'Madurai'];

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
  const { user } = useAuthStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [heroMode, setHeroMode] = useState<'travel' | 'breakdown'>('breakdown');
  const [activeTab, setActiveTab] = useState<ServiceTab>('all');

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
      navigate('/signup', { state: { from: { pathname: '/explore', search: `?${params.toString()}` } } });
      return;
    }
    navigate(target);
  };

  const filteredCards =
    activeTab === 'all'
      ? SERVICE_CARDS
      : SERVICE_CARDS.filter((c) => c.category === activeTab);

  return (
    <div className="overflow-x-hidden bg-[#F8F9FB] text-[#333333]">
      {/* 1. Zoho Hero Section + Floating Featured Services Card */}
      <section className="relative border-b border-[#E3E6EC] bg-[#F8F9FB]">
        <div className="bg-zoho-dots pointer-events-none absolute inset-0 opacity-40" />

        <div className="relative mx-auto grid max-w-[1280px] items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
          <FadeInUp className="space-y-6 lg:col-span-7">
            <div className="space-y-4">
              <h1 className="font-heading text-[36px] font-bold leading-[1.12] tracking-[-0.025em] text-[#010101] sm:text-[52px]">
                {t('hero.headline')}
              </h1>
              <div className="h-[3px] w-14 bg-[#E42527]" />
            </div>

            <p className="max-w-xl text-[17px] leading-[1.6] text-[#333333] sm:text-[19px]">
              {t('hero.subheadline')}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link to={gatedLink('/explore')} state={gatedState('/explore')}>
                <Button size="lg" variant="primary" className="uppercase tracking-wider text-[13px] font-bold">
                  {user ? t('hero.ctaPrimary') : 'Sign Up to Explore'}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to={gatedLink('/roadside-assistance')} state={gatedState('/roadside-assistance')}>
                <Button size="lg" variant="outline" className="border-[#D5DCE6] text-[#010101] hover:border-[#E42527] hover:bg-[#FDECEC] hover:text-[#E42527]">
                  <ShieldAlert className="h-4 w-4 text-[#E42527]" />
                  {t('hero.ctaSecondary')}
                </Button>
              </Link>
            </div>

            {/* Minimalist Zoho Logolinism Route Illustration */}
            <div className="hidden pt-6 sm:block">
              <svg viewBox="0 0 520 56" className="w-full max-w-lg text-[#010101]/15" fill="none">
                <path
                  d="M8 42 C 90 10, 165 50, 250 24 S 410 14, 508 36"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeDasharray="5 5"
                />
                <circle cx="8" cy="42" r="4.5" fill="#056CB8" />
                <circle cx="170" cy="32" r="4.5" fill="#FED600" stroke="#010101" strokeWidth="1.5" />
                <circle cx="345" cy="20" r="4.5" fill="#E42527" />
                <circle cx="508" cy="36" r="4.5" fill="#089949" />
              </svg>
            </div>
          </FadeInUp>

          {/* Right Column: Zoho-style Floating "FEATURED SERVICES" Box */}
          <FadeInUp delay={0.1} className="lg:col-span-5">
            <div className="overflow-hidden rounded-[6px] border border-[#E3E6EC] bg-white shadow-zoho-float">
              <div className="flex items-center justify-between border-b border-[#E3E6EC] bg-[#F8F9FB] px-5 py-3.5">
                <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#5C626E]">
                  Featured Services
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#089949]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#089949]" />
                  Verified Network
                </span>
              </div>

              <div className="divide-y divide-[#F0F2F5]">
                {FEATURED_APPS.map((app) => {
                  const Icon = app.icon;
                  return (
                    <Link
                      key={app.title}
                      to={gatedLink(app.to)}
                      state={gatedState(app.to)}
                      className="group flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-[#F3F5F9]"
                    >
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] shadow-sm ${app.iconBg}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-heading text-[15px] font-bold text-[#010101] group-hover:text-[#056CB8]">
                          {app.title}
                        </p>
                        <p className="truncate text-[12px] text-[#5C626E]">{app.desc}</p>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-[#9CA3AF] transition-transform group-hover:translate-x-0.5 group-hover:text-[#056CB8]" />
                    </Link>
                  );
                })}
              </div>

              <Link
                to={gatedLink('/explore')}
                state={gatedState('/explore')}
                className="flex items-center justify-between border-t border-[#E3E6EC] bg-white px-5 py-3.5 text-[12px] font-bold uppercase tracking-wider text-[#056CB8] transition-colors hover:bg-[#E0EDFD]/60"
              >
                <span>{user ? 'Explore All Services' : 'Sign Up to Explore All Services'}</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </FadeInUp>
        </div>
      </section>

      {/* 2. Quick Search & Location Bar */}
      <section className="relative z-10 mx-auto max-w-[1100px] px-4 py-8 sm:px-6">
        <form
          onSubmit={handleHeroSearch}
          className="rounded-[6px] border border-[#D5DCE6] bg-white p-4 shadow-zoho-card sm:p-5"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#F0F2F5] pb-3">
            <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#5C626E]">
              1. Set your travel location
            </span>
            <LocationPicker />
          </div>

          <div className="grid gap-3 sm:grid-cols-12">
            <div className="relative sm:col-span-6">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#5C626E]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search mechanics, Innova rental, tyre puncture..."
                className="w-full rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] py-2.5 pl-10 pr-4 text-sm text-[#010101] focus:border-[#056CB8] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-4">
              <select
                aria-label="Service category"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] px-3.5 py-2.5 text-sm text-[#010101] focus:border-[#056CB8] focus:bg-white focus:outline-none"
              >
                <option value="">All Service Categories</option>
                <option value="car-rentals">Car Rentals</option>
                <option value="cab-services">Cab Services</option>
                <option value="roadside-assistance">Roadside Assistance</option>
                <option value="repair-shops">Automobile Repair Shops</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <Button type="submit" variant="primary" className="h-full w-full uppercase tracking-wider text-xs font-bold">
                Search
              </Button>
            </div>
          </div>
        </form>
      </section>

      {/* 3. Signature Zoho Yellow All-in-One Suite Banner */}
      <section className="bg-[#FED600] text-[#010101]">
        <div className="mx-auto grid max-w-[1280px] items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:py-20">
          <div className="space-y-5 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-[3px] bg-black/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.1em] text-[#010101]">
              All-in-One Mobility Suite
            </div>
            <h2 className="font-heading text-[32px] font-bold leading-[1.15] text-[#010101] sm:text-[42px]">
              RoadConnect One
            </h2>
            <p className="text-[17px] font-semibold text-[#010101]/85">
              The operating system for uninterrupted road travel.
            </p>
            <p className="max-w-xl text-[15px] leading-relaxed text-[#1F1F1F]">
              Switch effortlessly between everyday car rentals, verified local cabs, on-site
              breakdown mechanics, and instant backup transport when a vehicle cannot be repaired on
              the spot.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link to={gatedLink('/continue-journey')} state={gatedState('/continue-journey')}>
                <Button size="lg" variant="primary" className="uppercase tracking-wider text-xs font-bold">
                  {user ? 'Try Continue Your Journey' : 'Sign Up to Explore'}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link
                to={gatedLink('/ai-assistant')}
                state={gatedState('/ai-assistant')}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#010101] underline decoration-2 underline-offset-4 hover:text-[#056CB8]"
              >
                Ask RoadConnect AI
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Interactive Corridor Preview on Crisp Zoho White Card inside Yellow Section */}
          <div className="lg:col-span-6">
            <div className="rounded-[6px] border border-black/10 bg-white p-6 shadow-zoho-float">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E3E6EC] pb-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#056CB8]">
                    Interactive Corridor Preview
                  </p>
                  <p className="font-heading text-base font-bold text-[#010101]">
                    Madurai → Mettupalayam → Ooty
                  </p>
                </div>
                <div className="inline-flex rounded-[4px] border border-[#E3E6EC] bg-[#F3F5F9] p-1 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setHeroMode('breakdown')}
                    className={`rounded-[3px] px-3 py-1 transition ${
                      heroMode === 'breakdown'
                        ? 'bg-[#E42527] text-white shadow-sm'
                        : 'text-[#5C626E] hover:text-[#010101]'
                    }`}
                  >
                    Breakdown
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroMode('travel')}
                    className={`rounded-[3px] px-3 py-1 transition ${
                      heroMode === 'travel'
                        ? 'bg-[#056CB8] text-white shadow-sm'
                        : 'text-[#5C626E] hover:text-[#010101]'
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
                  stroke={heroMode === 'breakdown' ? '#E42527' : '#056CB8'}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray="8 6"
                  initial={{ strokeDashoffset: 120, opacity: 0.4 }}
                  animate={{ strokeDashoffset: 0, opacity: 1 }}
                  transition={{ duration: 1.1, ease: 'easeInOut' }}
                />
                <circle cx="20" cy="75" r="6" fill="#056CB8" />
                <circle
                  cx="185"
                  cy="48"
                  r="7"
                  fill={heroMode === 'breakdown' ? '#E42527' : '#FED600'}
                  stroke="#010101"
                  strokeWidth="1.5"
                />
                <circle cx="340" cy="24" r="6" fill="#089949" />
              </svg>

              {heroMode === 'breakdown' ? (
                <div className="space-y-2 rounded-[4px] border border-[#FAC5C5] bg-[#FDECEC] p-3.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#010101]">
                      Issue: Tyre Puncture near Mettupalayam
                    </span>
                    <span className="rounded-[3px] bg-[#E6F6EC] px-2 py-0.5 text-[10px] font-bold text-[#089949]">
                      On-Site Available
                    </span>
                  </div>
                  <p className="text-[#333333]">
                    Connect with verified mobile mechanics or switch to replacement cabs via{' '}
                    <span className="font-bold text-[#056CB8]">Continue Your Journey</span>.
                  </p>
                </div>
              ) : (
                <div className="space-y-2 rounded-[4px] border border-[#BFDBFE] bg-[#E0EDFD]/60 p-3.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#010101]">
                      7-Seater MPV & Local Cab Discovery
                    </span>
                    <span className="rounded-[3px] bg-white px-2 py-0.5 text-[10px] font-bold text-[#056CB8]">
                      Verified Agencies
                    </span>
                  </div>
                  <p className="text-[#333333]">
                    Compare self-drive or chauffeur-driven vehicles and enquire directly via Call or
                    WhatsApp.
                  </p>
                </div>
              )}

              <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px] font-semibold text-[#010101]">
                <div className="rounded-[4px] border border-[#E3E6EC] bg-[#F8F9FB] p-2.5">
                  <Car className="mx-auto mb-1 h-4 w-4 text-[#056CB8]" />
                  <span>Car Rentals</span>
                </div>
                <div className="rounded-[4px] border border-[#E3E6EC] bg-[#F8F9FB] p-2.5">
                  <Wrench className="mx-auto mb-1 h-4 w-4 text-[#E42527]" />
                  <span>On-Site Repair</span>
                </div>
                <div className="rounded-[4px] border border-[#E3E6EC] bg-[#F8F9FB] p-2.5">
                  <Navigation className="mx-auto mb-1 h-4 w-4 text-[#089949]" />
                  <span>Backup Cabs</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Zoho Categorized Apps / Services Grid */}
      <section className="bg-white py-16 border-b border-[#E3E6EC]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-6 border-b border-[#E3E6EC] pb-6 md:flex-row md:items-end">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#F0483E]">
                Service Ecosystem
              </p>
              <h2 className="mt-1 font-heading text-2xl font-bold text-[#010101] sm:text-[34px]">
                Everything you need for a smoother journey
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['all', 'All Services'],
                  ['roadside', 'Roadside Breakdown'],
                  ['rentals', 'Car Rentals'],
                  ['cabs', 'Cab Services'],
                ] as const
              ).map(([tabId, label]) => (
                <button
                  key={tabId}
                  type="button"
                  onClick={() => setActiveTab(tabId)}
                  className={`border-b-2 px-3 py-2 text-[13px] font-semibold transition-colors ${
                    activeTab === tabId
                      ? 'border-[#F0483E] text-[#010101]'
                      : 'border-transparent text-[#5C626E] hover:text-[#010101]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <StaggerContainer className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCards.map((card) => {
              const Icon = card.icon;
              return (
                <StaggerItem key={card.title}>
                  <Link
                    to={gatedLink(card.to)}
                    state={gatedState(card.to)}
                    className="group flex h-full flex-col justify-between rounded-[6px] border border-[#E3E6EC] bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#056CB8] hover:shadow-zoho-card"
                  >
                    <div>
                      <div className={`inline-flex rounded-[4px] p-3 ${card.iconStyle}`}>
                        <Icon className="h-6 w-6" />
                      </div>
                      <h3 className="mt-4 font-heading text-[18px] font-bold text-[#010101] group-hover:text-[#056CB8]">
                        {card.title}
                      </h3>
                      <p className="mt-2 text-[14px] leading-relaxed text-[#5C626E]">
                        {card.desc}
                      </p>
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1 text-[12px] font-bold uppercase tracking-wider text-[#056CB8]">
                      {user ? 'Explore' : 'Sign up to explore'} <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </div>
      </section>

      {/* 5. Corridor Strip & How RoadConnect Works (Zoho Cool Snow #F3F5F9) */}
      <section className="border-b border-[#E3E6EC] bg-[#F3F5F9] py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 space-y-14">
          {/* Corridor hubs strip */}
          <div className="rounded-[6px] border border-[#E3E6EC] bg-white px-6 py-6">
            <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#5C626E]">
                Active Travel Corridors Across Tamil Nadu
              </span>
              <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10">
                {CORRIDOR_HUBS.map((city) => (
                  <Link
                    key={city}
                    to={gatedLink(`/explore?q=${encodeURIComponent(city)}`)}
                    state={user ? undefined : { from: { pathname: '/explore', search: `?q=${encodeURIComponent(city)}` } }}
                    className="font-heading text-[15px] font-bold text-[#333333] transition-colors hover:text-[#056CB8]"
                  >
                    {city}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* 4-Step Workflow */}
          <div>
            <div className="text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#056CB8]">
                Simple 4-Step Flow
              </p>
              <h2 className="mt-1 font-heading text-2xl font-bold text-[#010101] sm:text-[32px]">
                How RoadConnect Works
              </h2>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  step: '01',
                  title: 'Choose Location',
                  desc: 'Use GPS or pick your city along your travel route.',
                  icon: MapPin,
                  accent: 'text-[#056CB8]',
                },
                {
                  step: '02',
                  title: 'Select Service',
                  desc: 'Pick car rentals, cabs, or your exact vehicle breakdown issue.',
                  icon: Wrench,
                  accent: 'text-[#E42527]',
                },
                {
                  step: '03',
                  title: 'Compare Verified Providers',
                  desc: 'Check availability status, on-site capability, and real reviews.',
                  icon: ShieldCheck,
                  accent: 'text-[#089949]',
                },
                {
                  step: '04',
                  title: 'Call or WhatsApp Directly',
                  desc: 'Connect instantly with no middleman fees or delays.',
                  icon: Phone,
                  accent: 'text-[#010101]',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="rounded-[6px] border border-[#E3E6EC] bg-white p-6 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-heading text-2xl font-extrabold text-[#D5DCE6]">
                        {item.step}
                      </span>
                      <Icon className={`h-5 w-5 ${item.accent}`} />
                    </div>
                    <h3 className="mt-4 font-heading text-[16px] font-bold text-[#010101]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-[#5C626E]">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Zoho Corporate Blue Privacy & Real Travel Section (#056CB8) */}
      <section className="bg-[#056CB8] py-16 text-white lg:py-20">
        <div className="mx-auto grid max-w-[1280px] items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-[3px] bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-white">
              <ShieldCheck className="h-3.5 w-3.5 text-[#FED600]" />
              Privacy & Travel Reliability
            </div>
            <h2 className="font-heading text-[30px] font-bold leading-[1.18] text-white sm:text-[38px]">
              Built for Real Travel Situations
            </h2>
            <p className="max-w-xl text-[15px] leading-relaxed text-white/85">
              We never track background GPS without explicit consent. Connect directly with verified
              local providers and keep every journey moving.
            </p>

            <ul className="grid gap-3 sm:grid-cols-2 text-[14px] text-white/95">
              {[
                'Doorstep & on-site roadside mechanic filtering',
                'Manual availability status with freshness timestamps',
                'Problem-specific search: puncture, battery, engine, towing',
                'Administrator-verified local provider profiles',
                'Continue Your Journey replacement transport workflow',
                'RoadConnect AI grounded in live database listings',
              ].map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FED600]" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-5 lg:col-span-5">
            {/* Emergency Breakdown Card */}
            <div className="rounded-[6px] bg-white p-6 text-[#333333] shadow-zoho-float">
              <div className="inline-flex items-center gap-1.5 rounded-[3px] bg-[#FDECEC] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#E42527]">
                <ShieldAlert className="h-3.5 w-3.5" />
                Roadside Breakdown Support
              </div>
              <h3 className="mt-3 font-heading text-xl font-bold text-[#010101]">
                Stranded on the road?
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed text-[#5C626E]">
                Select your vehicle problem, share your location only when you choose, and contact
                nearby on-site mechanics via Call or WhatsApp.
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <Link to={gatedLink('/roadside-assistance')} state={gatedState('/roadside-assistance')}>
                  <Button variant="danger" size="md">
                    {user ? 'Find Roadside Help Now' : 'Sign Up for Roadside Help'}
                  </Button>
                </Link>
                <Link to={gatedLink('/continue-journey')} state={gatedState('/continue-journey')}>
                  <Button variant="outline" size="md">
                    Continue Your Journey
                  </Button>
                </Link>
              </div>
            </div>

            {/* Partner CTA Card */}
            <div className="rounded-[6px] border border-white/20 bg-[#045796] p-6 text-white">
              <h3 className="font-heading text-lg font-bold text-white">
                Own a rental agency, cab service, or workshop?
              </h3>
              <p className="mt-1.5 text-[13px] text-white/85">
                Register as a RoadConnect Partner, get verified, and receive direct customer calls
                and WhatsApp enquiries.
              </p>
              <Link to="/signup?role=provider" className="mt-4 inline-block">
                <Button variant="yellow" size="md" className="font-bold">
                  <MessageCircle className="h-4 w-4" />
                  Become a Partner
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FAQ Accordion */}
      <section className="bg-[#F8F9FB] py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#5C626E]">
              Questions & Answers
            </p>
            <h2 className="mt-1 font-heading text-2xl font-bold text-[#010101] sm:text-3xl">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="mt-8 space-y-3">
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
                    className="flex w-full items-center justify-between px-5 py-4 text-left font-heading text-[15px] font-semibold text-[#010101] hover:bg-[#F8F9FB]"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#5C626E] transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#F0483E]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-[#E3E6EC] px-5 py-4 text-[14px] leading-relaxed text-[#5C626E]">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. Zoho Pre-Footer Conversion Band */}
      <section className="border-t border-[#E3E6EC] bg-white py-14">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <h2 className="font-heading text-2xl font-bold text-[#010101] sm:text-[32px]">
            Ready to travel with total peace of mind?
          </h2>
          <p className="mt-3 text-[15px] text-[#5C626E]">
            Create a free traveller or partner account and connect directly with verified providers
            across Tamil Nadu.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/signup">
              <Button size="lg" variant="primary" className="uppercase tracking-wider text-xs font-bold">
                Sign Up to Explore
              </Button>
            </Link>
            <Link to={user ? '/explore' : '/signin'}>
              <Button size="lg" variant="outline">
                {user ? 'Explore Services' : 'Sign In'}
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
