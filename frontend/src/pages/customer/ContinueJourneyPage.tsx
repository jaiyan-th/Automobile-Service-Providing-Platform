import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Car, Navigation } from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { LocationPicker } from '@/components/common/LocationPicker';
import { ProviderCard } from '@/components/common/ProviderCard';
import { ProviderCardSkeleton } from '@/components/ui/Skeleton';
import { apiClient } from '@/services/apiClient';
import { useLocationStore } from '@/store/locationStore';
import type { PaginatedResponse, ProviderCard as ProviderCardType, VehicleItem } from '@/types/api';

export function ContinueJourneyPage() {
  const [searchParams] = useSearchParams();
  const fromProviderId = searchParams.get('fromProvider');
  const { latitude, longitude } = useLocationStore();
  const [minSeating, setMinSeating] = useState<string>('');

  const rentalsQuery = useQuery({
    queryKey: ['continue-journey-vehicles', minSeating, latitude, longitude],
    queryFn: async () => {
      const params: Record<string, any> = {};
      if (minSeating) params.min_seating = Number(minSeating);
      if (latitude !== null && longitude !== null) {
        params.lat = latitude;
        params.lng = longitude;
        params.radius_km = 40;
      }
      const res = await apiClient.get<VehicleItem[]>('/vehicles', { params });
      return res.data;
    },
  });

  const cabsQuery = useQuery({
    queryKey: ['continue-journey-cabs', latitude, longitude],
    queryFn: async () => {
      const endpoint = latitude !== null && longitude !== null ? '/providers/nearby' : '/providers';
      const params: Record<string, any> = {
        category: 'cab-services',
        page_size: 6,
      };
      if (latitude !== null && longitude !== null) {
        params.lat = latitude;
        params.lng = longitude;
        params.radius_km = 40;
      }
      const res = await apiClient.get<PaginatedResponse<ProviderCardType>>(endpoint, { params });
      return res.data.items;
    },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          {fromProviderId && (
            <Link
              to={`/providers/${fromProviderId}`}
              className="mb-2 inline-flex items-center gap-1 text-xs font-semibold text-brand-blue hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Return to Mechanic Listing
            </Link>
          )}
          <h1 className="font-heading text-2xl font-bold text-brand-navy sm:text-3xl">
            Continue Your Journey
          </h1>
          <p className="mt-1 text-sm text-brand-muted">
            If your vehicle cannot be repaired immediately, discover nearby cabs and rental cars
            from your current location.
          </p>
        </div>
        <LocationPicker />
      </div>

      <div className="flex items-center gap-3 rounded-2xl border border-brand-border bg-white p-4">
        <label className="text-xs font-semibold text-brand-navy">
          Passengers / Seating needed:
        </label>
        <select
          value={minSeating}
          onChange={(e) => setMinSeating(e.target.value)}
          className="rounded-xl border border-brand-border bg-slate-50 px-3 py-2 text-sm"
        >
          <option value="">Any Capacity</option>
          <option value="4">4+ Passengers</option>
          <option value="7">7+ Passengers (Family SUV / MPV)</option>
          <option value="12">12+ Passengers</option>
        </select>
      </div>

      {/* Nearby Cabs */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 font-heading text-xl font-bold text-brand-navy">
          <Navigation className="h-5 w-5 text-brand-teal" />
          Nearby Cab Services
        </h2>
        {cabsQuery.isLoading ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <ProviderCardSkeleton key={n} />
            ))}
          </div>
        ) : cabsQuery.data && cabsQuery.data.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {cabsQuery.data.map((p) => (
              <ProviderCard key={p.id} provider={p} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-brand-muted">No cab providers found in this radius.</p>
        )}
      </section>

      {/* Nearby Rental Vehicles */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 font-heading text-xl font-bold text-brand-navy">
          <Car className="h-5 w-5 text-brand-blue" />
          Available Replacement Rental Cars
        </h2>
        {rentalsQuery.isLoading ? (
          <p className="text-sm text-brand-muted">Loading replacement vehicles...</p>
        ) : rentalsQuery.data && rentalsQuery.data.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {rentalsQuery.data.map((v) => (
              <div
                key={v.id}
                className="rounded-2xl border border-brand-border bg-white p-5 shadow-sm"
              >
                <h3 className="font-heading font-bold text-brand-navy">{v.vehicle_name}</h3>
                <p className="text-xs text-brand-muted">
                  {v.provider_name} · {v.seating_capacity} Seats · {v.rental_type.replace('_', ' ')}
                </p>
                <Link
                  to={`/providers/${v.provider_id}`}
                  className="mt-3 inline-block text-xs font-semibold text-brand-blue hover:underline"
                >
                  View Agency & Contact →
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-brand-muted">No rental vehicles matched your capacity filter.</p>
        )}
      </section>
    </div>
  );
}
