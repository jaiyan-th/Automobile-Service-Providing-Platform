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
import { Link, useNavigate } from 'react-router-dom';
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

  return (
    <header className="sticky top-0 z-40 border-b border-[#E3E3E3] bg-[#F7F8F5]/95 backdrop-blur-md">
      <div className="flex h-14 items-center justify-between px-4">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            className="rounded-xl border border-[#E3E3E3] bg-white p-1.5 text-[#171717] transition hover:bg-[#F6F8EA]"
            aria-label="Open App Menu"
          >
            {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <Link to="/" onClick={() => setDrawerOpen(false)}>
            <BrandLogo />
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={user ? '/explore' : '/signup'}
            className="hidden max-w-[130px] items-center gap-1 truncate rounded-xl border border-[#E3E3E3] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#282828] xs:inline-flex"
            title={locationLabel}
          >
            <MapPin className="h-3 w-3 shrink-0 text-[#7C8A1B]" />
            <span className="truncate">{locationLabel.split(',')[0]}</span>
          </Link>

          {user ? (
            <Link
              to={dashboardPath}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1F1F1F] px-3 py-1.5 font-poppins text-xs font-medium text-[#E7FE54] transition hover:bg-black"
            >
              <User className="h-3.5 w-3.5" />
              <span className="max-w-[72px] truncate">{user.full_name.split(' ')[0]}</span>
            </Link>
          ) : (
            <Link
              to="/signin"
              className="rounded-xl bg-[#1F1F1F] px-3.5 py-1.5 font-poppins text-[11px] font-semibold text-[#E7FE54] transition hover:bg-black"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>

      {/* Mobile App Slide-down Drawer */}
      {drawerOpen && (
        <div className="border-t border-[#E3E3E3] bg-white px-4 py-4 shadow-rc-card">
          <div className="mb-3 flex items-center gap-1.5 rounded-xl border border-[#E3E3E3] bg-[#F6F8EA] px-3 py-2 text-xs text-[#636363]">
            <MapPin className="h-3.5 w-3.5 text-[#7C8A1B]" />
            <span className="truncate font-semibold text-[#171717]">{locationLabel}</span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
            <Link
              to="/explore"
              onClick={() => setDrawerOpen(false)}
              className="flex items-center gap-2 rounded-xl border border-[#E3E3E3] bg-[#F7F8F5] p-2.5 text-[#171717] hover:bg-[#F6F8EA]"
            >
              <Compass className="h-4 w-4 text-[#7C8A1B]" />
              Explore
            </Link>
            <Link
              to="/rentals"
              onClick={() => setDrawerOpen(false)}
              className="flex items-center gap-2 rounded-xl border border-[#E3E3E3] bg-[#F7F8F5] p-2.5 text-[#171717] hover:bg-[#F6F8EA]"
            >
              <Car className="h-4 w-4 text-[#1F1F1F]" />
              Car Rentals
            </Link>
            <Link
              to="/cabs"
              onClick={() => setDrawerOpen(false)}
              className="flex items-center gap-2 rounded-xl border border-[#E3E3E3] bg-[#F7F8F5] p-2.5 text-[#171717] hover:bg-[#F6F8EA]"
            >
              <Navigation className="h-4 w-4 text-[#7C8A1B]" />
              Cab Services
            </Link>
            <Link
              to="/roadside-assistance"
              onClick={() => setDrawerOpen(false)}
              className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-2.5 text-red-700"
            >
              <ShieldAlert className="h-4 w-4" />
              Roadside Help
            </Link>
            <Link
              to="/continue-journey"
              onClick={() => setDrawerOpen(false)}
              className="flex items-center gap-2 rounded-xl border border-[#E3E3E3] bg-[#F7F8F5] p-2.5 text-[#171717]"
            >
              <Wrench className="h-4 w-4 text-[#1F1F1F]" />
              Continue Trip
            </Link>
            <Link
              to="/ai-assistant"
              onClick={() => setDrawerOpen(false)}
              className="flex items-center gap-2 rounded-xl border border-[#E3E3E3] bg-[#F6F8EA] p-2.5 text-[#171717]"
            >
              <Sparkles className="h-4 w-4 text-[#7C8A1B]" />
              RoadConnect AI
            </Link>
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-[#E3E3E3] pt-3">
            {user ? (
              <>
                <Link
                  to={dashboardPath}
                  onClick={() => setDrawerOpen(false)}
                  className="text-xs font-bold text-[#171717] underline"
                >
                  Open Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-red-600"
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
                  className="text-xs font-semibold text-[#282828]"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setDrawerOpen(false)}
                  className="rounded-xl bg-[#E7FE54] px-3.5 py-1.5 font-poppins text-xs font-semibold text-[#171717] border border-[#7C8A1B]/30"
                >
                  Sign Up to Explore
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
