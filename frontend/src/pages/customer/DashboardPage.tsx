import { useQuery } from '@tanstack/react-query';
import { Bookmark, Car, Compass, Navigation, ShieldAlert, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LocationPicker } from '@/components/common/LocationPicker';
import { apiClient } from '@/services/apiClient';
import { useAuthStore } from '@/store/authStore';

export function DashboardPage() {
  const { user } = useAuthStore();

  const { data: savedProviders } = useQuery({
    queryKey: ['saved-providers'],
    queryFn: async () => {
      const res = await apiClient.get<any[]>('/users/me/saved-providers');
      return res.data;
    },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-gradient-to-r from-white via-blue-50/50 to-teal-50/40 p-6 text-slate-900 shadow-sm sm:p-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-teal">
            Customer Dashboard
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold text-slate-900 sm:text-3xl">
            Welcome, {user?.full_name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Quickly find rentals, cabs, or on-site roadside assistance around your location.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-3 text-brand-text shadow-sm">
          <LocationPicker />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { to: '/explore', label: 'Explore Services', icon: Compass, cls: 'bg-blue-50 text-brand-blue' },
          { to: '/rentals', label: 'Car Rentals', icon: Car, cls: 'bg-slate-100 text-brand-navy' },
          { to: '/cabs', label: 'Cab Services', icon: Navigation, cls: 'bg-teal-50 text-brand-teal' },
          { to: '/roadside-assistance', label: 'Roadside Help', icon: ShieldAlert, cls: 'bg-red-50 text-brand-emergency' },
          { to: '/ai-assistant', label: 'RoadConnect AI', icon: Sparkles, cls: 'bg-emerald-50 text-emerald-700' },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className="flex items-center gap-3 rounded-2xl border border-brand-border bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className={`rounded-xl p-2.5 ${item.cls}`}>
                <Icon className="h-5 w-5" />
              </div>
              <span className="font-heading text-sm font-bold text-brand-navy">{item.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Saved Providers */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-heading text-xl font-bold text-brand-navy">
            <Bookmark className="h-5 w-5 text-brand-blue" />
            Saved Providers
          </h2>
          <Link to="/explore" className="text-xs font-semibold text-brand-blue hover:underline">
            Find More →
          </Link>
        </div>

        {savedProviders && savedProviders.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {savedProviders.map((sp) => (
              <Link
                key={sp.provider_id}
                to={`/providers/${sp.provider_id}`}
                className="rounded-2xl border border-brand-border bg-white p-5 shadow-sm hover:border-brand-blue"
              >
                <h3 className="font-heading font-bold text-brand-navy">{sp.business_name}</h3>
                <p className="mt-1 text-xs text-brand-muted">
                  {sp.city}, {sp.state} · Status: {sp.availability_status}
                </p>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-brand-border bg-white p-6 text-sm text-brand-muted">
            You haven't saved any providers yet. Bookmark providers you trust for quick access
            during trips.
          </div>
        )}
      </section>
    </div>
  );
}
