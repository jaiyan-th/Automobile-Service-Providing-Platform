import { Car, Globe, Menu, ShieldAlert, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { apiClient } from '@/services/apiClient';
import { useAuthStore } from '@/store/authStore';

export function Navbar() {
  const { t, i18n } = useTranslation();
  const { user, clearAuth } = useAuthStore();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleLanguage = () => {
    const next = i18n.language === 'en' ? 'ta' : 'en';
    i18n.changeLanguage(next);
  };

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
    <header className="sticky top-0 z-40 border-b border-brand-border bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-brand-blue shadow-sm">
            <Car className="h-5 w-5" />
          </div>
          <span className="font-heading text-xl font-extrabold tracking-tight text-slate-900">
            Road<span className="text-brand-blue">Connect</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-brand-text lg:flex">
          <NavLink
            to="/explore"
            className={({ isActive }) =>
              isActive ? 'text-brand-blue font-semibold' : 'hover:text-brand-blue'
            }
          >
            {t('nav.explore')}
          </NavLink>
          <NavLink
            to="/rentals"
            className={({ isActive }) =>
              isActive ? 'text-brand-blue font-semibold' : 'hover:text-brand-blue'
            }
          >
            {t('nav.rentals')}
          </NavLink>
          <NavLink
            to="/cabs"
            className={({ isActive }) =>
              isActive ? 'text-brand-blue font-semibold' : 'hover:text-brand-blue'
            }
          >
            {t('nav.cabs')}
          </NavLink>
          <NavLink
            to="/roadside-assistance"
            className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-brand-emergency hover:bg-red-100"
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            {t('nav.roadside')}
          </NavLink>
          <NavLink
            to="/ai-assistant"
            className="inline-flex items-center gap-1 text-brand-teal font-semibold hover:text-teal-700"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {t('nav.ai')}
          </NavLink>
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <button
            type="button"
            onClick={toggleLanguage}
            className="inline-flex items-center gap-1 rounded-lg border border-brand-border px-2.5 py-1.5 text-xs font-semibold text-brand-text hover:bg-slate-50"
            title="Switch Language"
          >
            <Globe className="h-3.5 w-3.5 text-brand-blue" />
            {i18n.language === 'en' ? 'தமிழ்' : 'EN'}
          </button>

          {user ? (
            <>
              <Link
                to={dashboardPath}
                className="rounded-xl border border-brand-border px-3.5 py-2 text-xs font-semibold text-brand-navy hover:bg-slate-50"
              >
                {t('nav.dashboard')}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-xl bg-brand-navy px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                {t('nav.signout')}
              </button>
            </>
          ) : (
            <>
              <Link
                to="/signin"
                className="px-3 py-2 text-sm font-semibold text-brand-text hover:text-brand-blue"
              >
                {t('nav.signin')}
              </Link>
              <Link
                to="/signup"
                className="rounded-xl bg-brand-blue px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
              >
                {t('nav.signup')}
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="rounded-lg p-2 text-brand-navy lg:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-brand-border bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-3 text-sm font-medium">
            <Link to="/explore" onClick={() => setMobileOpen(false)}>
              {t('nav.explore')}
            </Link>
            <Link to="/rentals" onClick={() => setMobileOpen(false)}>
              {t('nav.rentals')}
            </Link>
            <Link to="/cabs" onClick={() => setMobileOpen(false)}>
              {t('nav.cabs')}
            </Link>
            <Link
              to="/roadside-assistance"
              className="font-semibold text-brand-emergency"
              onClick={() => setMobileOpen(false)}
            >
              {t('nav.roadside')}
            </Link>
            <Link to="/ai-assistant" onClick={() => setMobileOpen(false)}>
              {t('nav.ai')}
            </Link>
            <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={toggleLanguage}
                className="rounded-lg border border-brand-border px-3 py-1.5 text-xs font-semibold"
              >
                {i18n.language === 'en' ? 'தமிழ்' : 'English'}
              </button>
              {user ? (
                <>
                  <Link
                    to={dashboardPath}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg bg-brand-blue px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    {t('nav.dashboard')}
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-lg bg-brand-navy px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    {t('nav.signout')}
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/signin"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg border border-brand-border px-3 py-1.5 text-xs font-semibold"
                  >
                    {t('nav.signin')}
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg bg-brand-blue px-3 py-1.5 text-xs font-semibold text-white"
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
