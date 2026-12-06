import {
  Car,
  Compass,
  LogOut,
  MapPin,
  Menu,
  Navigation,
  ShieldAlert,
  Sparkles,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { BrandLogo } from '@/components/common/BrandLogo';
import { apiClient } from '@/services/apiClient';
import { useAuthStore } from '@/store/authStore';
import { useLocationStore } from '@/store/locationStore';

export function Navbar() {
  const { user, clearAuth } = useAuthStore();
  const { locationLabel } = useLocationStore();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch {
      // ignore
    }
    clearAuth();
    setDrawerOpen(false);
    navigate('/');
  };

  const dashboardPath =
    user?.role === 'admin'
      ? '/admin/dashboard'
      : user?.role === 'provider'
        ? '/partner/dashboard'
        : '/dashboard';

  const desktopLinks = [
    { to: '/explore', label: 'Explore' },
    { to: '/rentals', label: 'Car Rentals' },
    { to: '/cabs', label: 'Cab Services' },
    { to: '/roadside-assistance', label: 'Roadside Help', urgent: true },
    { to: '/continue-journey', label: 'Continue Trip' },
    { to: '/ai-assistant', label: 'AI Help' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#E3E6EC] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 md:h-16 lg:px-12">
        <div className="flex items-center gap-3 md:gap-8">
          <button
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            className="rounded-[6px] border border-[#E3E6EC] bg-[#F8F9FB] p-1.5 text-[#0F172A] transition hover:border-[#056CB8] md:hidden"
            aria-label="Open App Menu"
          >
            {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <Link to="/" onClick={() => setDrawerOpen(false)}>
            <BrandLogo />
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:gap-2 md:flex">
            {desktopLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `rounded-[6px] px-3 py-2 font-poppins text-[13px] font-medium transition-colors ${
                    isActive
                      ? link.urgent
                        ? 'bg-[#FDECEC] text-[#E42527] font-semibold'
                        : 'bg-[#EBF5FF] text-[#056CB8] font-semibold'
                      : link.urgent
                        ? 'text-[#E42527] hover:bg-[#FDECEC]/60'
                        : 'text-[#334155] hover:bg-[#F8F9FB] hover:text-[#056CB8]'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to={user ? '/explore' : '/signup'}
            className="hidden max-w-[180px] items-center gap-1.5 truncate rounded-[6px] border border-[#E3E6EC] bg-[#F8F9FB] px-3 py-1.5 text-xs font-medium text-[#334155] transition hover:border-[#056CB8] sm:inline-flex"
            title={locationLabel}
          >
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#056CB8]" />
            <span className="truncate">{locationLabel.split(',')[0]}</span>
          </Link>

          {user ? (
            <div className="flex items-center gap-2">
              <Link
                to={dashboardPath}
                className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#056CB8] px-3.5 py-2 font-poppins text-xs font-semibold text-white transition hover:bg-[#045694]"
              >
                <User className="h-3.5 w-3.5" />
                <span className="max-w-[96px] truncate">{user.full_name.split(' ')[0]}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="hidden items-center gap-1 rounded-[6px] border border-[#E3E6EC] bg-white px-2.5 py-2 font-poppins text-xs font-medium text-[#475569] transition hover:border-[#FAC5C5] hover:text-[#E42527] md:inline-flex"
                title="Sign Out"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/signin"
                className="rounded-[6px] px-3 py-2 font-poppins text-xs font-semibold text-[#0F172A] transition hover:text-[#056CB8] md:text-[13px]"
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                className="rounded-[6px] bg-[#056CB8] px-3.5 py-2 font-poppins text-xs font-semibold text-white shadow-sm transition hover:bg-[#045694] md:px-4 md:text-[13px]"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile App Slide-down Drawer */}
      {drawerOpen && (
        <div className="border-t border-[#E3E6EC] bg-white px-4 py-4 shadow-lg md:hidden">
          <div className="mb-3 flex items-center gap-1.5 rounded-[6px] border border-[#E3E6EC] bg-[#F8F9FB] px-3 py-2 text-xs text-[#475569]">
            <MapPin className="h-3.5 w-3.5 text-[#056CB8]" />
            <span className="truncate font-semibold text-[#0F172A]">{locationLabel}</span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
            <Link
              to="/explore"
              onClick={() => setDrawerOpen(false)}
              className="flex items-center gap-2 rounded-[6px] border border-[#E3E6EC] bg-[#F8F9FB] p-2.5 text-[#0F172A] hover:border-[#056CB8]"
            >
              <Compass className="h-4 w-4 text-[#056CB8]" />
              Explore
            </Link>
            <Link
              to="/rentals"
              onClick={() => setDrawerOpen(false)}
              className="flex items-center gap-2 rounded-[6px] border border-[#E3E6EC] bg-[#F8F9FB] p-2.5 text-[#0F172A] hover:border-[#056CB8]"
            >
              <Car className="h-4 w-4 text-[#056CB8]" />
              Car Rentals
            </Link>
            <Link
              to="/cabs"
              onClick={() => setDrawerOpen(false)}
              className="flex items-center gap-2 rounded-[6px] border border-[#E3E6EC] bg-[#F8F9FB] p-2.5 text-[#0F172A] hover:border-[#056CB8]"
            >
              <Navigation className="h-4 w-4 text-[#089949]" />
              Cab Services
            </Link>
            <Link
              to="/roadside-assistance"
              onClick={() => setDrawerOpen(false)}
              className="flex items-center gap-2 rounded-[6px] border border-[#FAC5C5] bg-[#FDECEC] p-2.5 text-[#E42527]"
            >
              <ShieldAlert className="h-4 w-4" />
              Roadside Help
            </Link>
            <Link
              to="/continue-journey"
              onClick={() => setDrawerOpen(false)}
              className="flex items-center gap-2 rounded-[6px] border border-[#E3E6EC] bg-[#F8F9FB] p-2.5 text-[#0F172A]"
            >
              <Wrench className="h-4 w-4 text-[#056CB8]" />
              Continue Trip
            </Link>
            <Link
              to="/ai-assistant"
              onClick={() => setDrawerOpen(false)}
              className="flex items-center gap-2 rounded-[6px] border border-[#BFDBFE] bg-[#EBF5FF] p-2.5 text-[#056CB8]"
            >
              <Sparkles className="h-4 w-4" />
              RoadConnect AI
            </Link>
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-[#E3E6EC] pt-3">
            {user ? (
              <>
                <Link
                  to={dashboardPath}
                  onClick={() => setDrawerOpen(false)}
                  className="text-xs font-bold text-[#056CB8] underline"
                >
                  Open Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#E42527]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/signin"
                  onClick={() => setDrawerOpen(false)}
                  className="text-xs font-semibold text-[#0F172A]"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setDrawerOpen(false)}
                  className="rounded-[6px] bg-[#056CB8] px-3.5 py-1.5 font-poppins text-xs font-semibold text-white"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
