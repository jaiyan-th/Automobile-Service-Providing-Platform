import {
  Car,
  ChevronDown,
  Compass,
  Menu,
  Navigation,
  ShieldAlert,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { BrandLogo } from '@/components/common/BrandLogo';
import { apiClient } from '@/services/apiClient';
import { useAuthStore } from '@/store/authStore';

const SERVICE_MENU_ITEMS = [
  {
    title: 'Explore All Services',
    desc: 'Search verified rentals, cabs & mechanics by location',
    to: '/explore',
    icon: Compass,
    color: 'text-[#056CB8] bg-[#E0EDFD]',
  },
  {
    title: 'Car Rentals',
    desc: 'Self-drive & chauffeur-driven cars across Tamil Nadu',
    to: '/rentals',
    icon: Car,
    color: 'text-[#056CB8] bg-[#E0EDFD]',
  },
  {
    title: 'Cab Services',
    desc: 'Airport drops, local rides & outstation verified cabs',
    to: '/cabs',
    icon: Navigation,
    color: 'text-[#089949] bg-[#E6F6EC]',
  },
  {
    title: 'Roadside Assistance',
    desc: 'On-site puncture, battery, engine & towing support',
    to: '/roadside-assistance',
    icon: ShieldAlert,
    color: 'text-[#E42527] bg-[#FDECEC]',
  },
  {
    title: 'Continue Your Journey',
    desc: 'Instant backup rental or cab when repairs take time',
    to: '/continue-journey',
    icon: Wrench,
    color: 'text-[#854D0E] bg-[#FFF8CC]',
  },
  {
    title: 'RoadConnect AI',
    desc: 'Natural-language assistance grounded in live listings',
    to: '/ai-assistant',
    icon: Sparkles,
    color: 'text-[#0067FF] bg-[#E0EDFD]',
  },
];

export function Navbar() {
  const { t } = useTranslation();
  const { user, clearAuth } = useAuthStore();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch {
      // ignore
    }
    clearAuth();
    navigate('/');
  };

  const dashboardPath =
    user?.role === 'admin'
      ? '/admin/dashboard'
      : user?.role === 'provider'
        ? '/partner/dashboard'
        : '/dashboard';

  return (
    <header className="sticky top-0 z-40 border-b border-[#E3E6EC] bg-white">
      <div className="mx-auto flex h-[68px] max-w-[1280px] items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Link to="/" className="shrink-0">
            <BrandLogo />
          </Link>

          <nav className="hidden items-center gap-6 text-[14px] font-medium text-[#333333] lg:flex">
            <div
              className="relative"
              onMouseEnter={() => setServicesOpen(true)}
              onMouseLeave={() => setServicesOpen(false)}
            >
              <button
                type="button"
                onClick={() => setServicesOpen((v) => !v)}
                className="inline-flex items-center gap-1 py-2 text-[#010101] transition-colors hover:text-[#F0483E]"
              >
                <span>Services</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${servicesOpen ? 'rotate-180 text-[#F0483E]' : ''}`}
                />
              </button>

              {servicesOpen && (
                <div className="absolute left-0 top-full z-50 w-[540px] pt-1">
                  <div className="grid grid-cols-2 gap-1 rounded-[6px] border border-[#E3E6EC] bg-white p-3 shadow-zoho-float">
                    {SERVICE_MENU_ITEMS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => setServicesOpen(false)}
                          className="flex items-start gap-3 rounded-[4px] p-2.5 transition-colors hover:bg-[#F3F5F9]"
                        >
                          <div className={`mt-0.5 rounded-[4px] p-2 ${item.color}`}>
                            <Icon className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="text-[13px] font-semibold text-[#010101]">{item.title}</p>
                            <p className="text-[11px] leading-snug text-[#5C626E]">{item.desc}</p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <NavLink
              to="/explore"
              className={({ isActive }) =>
                isActive
                  ? 'font-semibold text-[#F0483E]'
                  : 'text-[#333333] transition-colors hover:text-[#F0483E]'
              }
            >
              {t('nav.explore')}
            </NavLink>
            <NavLink
              to="/rentals"
              className={({ isActive }) =>
                isActive
                  ? 'font-semibold text-[#F0483E]'
                  : 'text-[#333333] transition-colors hover:text-[#F0483E]'
              }
            >
              {t('nav.rentals')}
            </NavLink>
            <NavLink
              to="/cabs"
              className={({ isActive }) =>
                isActive
                  ? 'font-semibold text-[#F0483E]'
                  : 'text-[#333333] transition-colors hover:text-[#F0483E]'
              }
            >
              {t('nav.cabs')}
            </NavLink>
            <NavLink
              to="/roadside-assistance"
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 transition-colors ${
                  isActive
                    ? 'font-semibold text-[#E42527]'
                    : 'font-medium text-[#E42527] hover:text-[#B91C1C]'
                }`
              }
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              {t('nav.roadside')}
            </NavLink>
            <NavLink
              to="/ai-assistant"
              className={({ isActive }) =>
                `inline-flex items-center gap-1 transition-colors ${
                  isActive
                    ? 'font-semibold text-[#056CB8]'
                    : 'text-[#056CB8] hover:text-[#0047FF]'
                }`
              }
            >
              <Sparkles className="h-3.5 w-3.5" />
              {t('nav.ai')}
            </NavLink>
          </nav>
        </div>

        <div className="hidden items-center gap-4 lg:flex">
          {user ? (
            <div className="flex items-center gap-2.5">
              <Link
                to={dashboardPath}
                className="rounded-[4px] border border-[#D5DCE6] bg-white px-4 py-2 text-xs font-semibold text-[#010101] transition-colors hover:border-[#056CB8] hover:text-[#056CB8]"
              >
                {t('nav.dashboard')}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-[4px] bg-[#010101] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#333333]"
              >
                {t('nav.signout')}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-5">
              <Link
                to="/signin"
                className="text-[14px] font-medium text-[#F0483E] transition-colors hover:text-[#D93B32]"
              >
                {t('nav.signin')}
              </Link>
              <Link
                to="/signup"
                className="rounded-[3px] bg-[#F0483E] px-5 py-2.5 text-[12px] font-bold uppercase tracking-wider text-white shadow-zoho-red transition-all hover:bg-[#D93B32]"
              >
                {t('nav.signup')}
              </Link>
            </div>
          )}
        </div>

        <button
          type="button"
          className="rounded-[4px] p-2 text-[#010101] hover:bg-[#F3F5F9] lg:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#E3E6EC] bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-3 text-sm font-medium text-[#333333]">
            <Link to="/explore" onClick={() => setMobileOpen(false)} className="hover:text-[#F0483E]">
              {t('nav.explore')}
            </Link>
            <Link to="/rentals" onClick={() => setMobileOpen(false)} className="hover:text-[#F0483E]">
              {t('nav.rentals')}
            </Link>
            <Link to="/cabs" onClick={() => setMobileOpen(false)} className="hover:text-[#F0483E]">
              {t('nav.cabs')}
            </Link>
            <Link
              to="/roadside-assistance"
              className="font-semibold text-[#E42527]"
              onClick={() => setMobileOpen(false)}
            >
              {t('nav.roadside')}
            </Link>
            <Link
              to="/continue-journey"
              onClick={() => setMobileOpen(false)}
              className="hover:text-[#056CB8]"
            >
              Continue Your Journey
            </Link>
            <Link
              to="/ai-assistant"
              onClick={() => setMobileOpen(false)}
              className="font-semibold text-[#056CB8]"
            >
              {t('nav.ai')}
            </Link>
            <div className="flex items-center gap-2 border-t border-[#E3E6EC] pt-3">
              {user ? (
                <>
                  <Link
                    to={dashboardPath}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-[4px] bg-[#056CB8] px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    {t('nav.dashboard')}
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-[4px] bg-[#010101] px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    {t('nav.signout')}
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/signin"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-[4px] border border-[#E3E6EC] px-3 py-1.5 text-xs font-semibold text-[#333333]"
                  >
                    {t('nav.signin')}
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-[4px] bg-[#F0483E] px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide text-white"
                  >
                    {t('nav.signup')}
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
