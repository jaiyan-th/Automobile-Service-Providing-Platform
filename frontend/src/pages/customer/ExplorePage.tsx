import { useQuery } from '@tanstack/react-query';
import { List, Map as MapIcon, Search, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LocationPicker } from '@/components/common/LocationPicker';
import { ProviderCard } from '@/components/common/ProviderCard';
import { ProviderMap } from '@/components/maps/ProviderMap';
import { Button } from '@/components/ui/Button';
import { ProviderCardSkeleton } from '@/components/ui/Skeleton';
import { apiClient } from '@/services/apiClient';
import { useLocationStore } from '@/store/locationStore';
import type { PaginatedResponse, ProviderCard as ProviderCardType } from '@/types/api';

export function ExplorePage() {
  const [searchParams] = useSearchParams();
  const { latitude, longitude } = useLocationStore();

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [radiusKm, setRadiusKm] = useState(25);
  const [minRating, setMinRating] = useState<string>('');
  const [availability, setAvailability] = useState<string>('');
  const [onSiteOnly, setOnSiteOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'distance' | 'rating' | 'availability'>(
    latitude !== null ? 'distance' : 'rating',
  );
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: [
      'providers',
      q,
      category,
      latitude,
      longitude,
      radiusKm,
      minRating,
      availability,
      onSiteOnly,
      sortBy,
      page,
    ],
    queryFn: async () => {
      const endpoint = latitude !== null && longitude !== null ? '/providers/nearby' : '/providers';
      const params: Record<string, any> = {
        page,
        page_size: 12,
        sort_by: latitude !== null ? sortBy : sortBy === 'distance' ? 'rating' : sortBy,
      };
      if (latitude !== null && longitude !== null) {
        params.lat = latitude;
        params.lng = longitude;
        params.radius_km = radiusKm;
      }
      if (q.trim()) params.q = q.trim();
      if (category) params.category = category;
      if (minRating) params.min_rating = Number(minRating);
      if (availability) params.availability = availability;
      if (onSiteOnly) params.on_site_only = true;

      const res = await apiClient.get<PaginatedResponse<ProviderCardType>>(endpoint, { params });
      return res.data;
    },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brand-navy sm:text-3xl">
            Explore Services
          </h1>
          <p className="text-sm text-brand-muted">
            Discover verified car rentals, cab services, and mechanics near your route.
          </p>
        </div>
        <LocationPicker />
      </div>

      {/* Filters Bar */}
      <div className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm space-y-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-brand-muted" />
            <input
              type="text"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Search business, city, or service..."
              className="w-full rounded-xl border border-brand-border bg-slate-50 py-2.5 pl-9 pr-3 text-sm focus:border-brand-blue focus:bg-white focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter by category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-brand-border bg-slate-50 px-3 py-2.5 text-sm"
            >
              <option value="">All Categories</option>
              <option value="car-rentals">Car Rentals</option>
              <option value="cab-services">Cab Services</option>
              <option value="roadside-assistance">Roadside Assistance</option>
              <option value="repair-shops">Automobile Repair Shops</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Search radius"
              value={radiusKm}
              onChange={(e) => {
                setRadiusKm(Number(e.target.value));
                setPage(1);
              }}
              className="w-full rounded-xl border border-brand-border bg-slate-50 px-3 py-2.5 text-sm"
            >
              <option value={5}>Within 5 km</option>
              <option value={10}>Within 10 km</option>
              <option value={25}>Within 25 km</option>
              <option value={50}>Within 50 km</option>
            </select>
          </div>

          <div className="md:col-span-3 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                viewMode === 'list'
                  ? 'bg-brand-navy text-white'
                  : 'border border-brand-border text-brand-text'
              }`}
            >
              <List className="h-4 w-4" />
              List
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                viewMode === 'map'
                  ? 'bg-brand-navy text-white'
                  : 'border border-brand-border text-brand-text'
              }`}
            >
              <MapIcon className="h-4 w-4" />
              Map
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3 text-xs">
          <span className="inline-flex items-center gap-1 font-semibold text-brand-muted">
            <SlidersHorizontal className="h-3.5 w-3.5" /> Filters:
          </span>
          <select
            aria-label="Availability filter"
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            className="rounded-lg border border-brand-border px-2.5 py-1.5"
          >
            <option value="">Any Availability</option>
            <option value="available">Available Now</option>
            <option value="busy">Busy</option>
          </select>

          <select
            aria-label="Minimum rating"
            value={minRating}
            onChange={(e) => setMinRating(e.target.value)}
            className="rounded-lg border border-brand-border px-2.5 py-1.5"
          >
            <option value="">Any Rating</option>
            <option value="4">4.0+ Stars</option>
            <option value="3">3.0+ Stars</option>
          </select>

          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-brand-border px-2.5 py-1.5 font-medium">
            <input
              type="checkbox"
              checked={onSiteOnly}
              onChange={(e) => setOnSiteOnly(e.target.checked)}
            />
            On-site repair supported
          </label>

          <select
            aria-label="Sort by"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="ml-auto rounded-lg border border-brand-border px-2.5 py-1.5 font-medium"
          >
            <option value="distance">Sort: Nearest</option>
            <option value="rating">Sort: Highest Rated</option>
            <option value="availability">Sort: Available First</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <ProviderCardSkeleton key={n} />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
          Unable to load providers.{' '}
          <button type="button" onClick={() => refetch()} className="font-semibold underline">
            Retry
          </button>
        </div>
      ) : data && data.items.length === 0 ? (
        <div className="rounded-2xl border border-brand-border bg-white p-10 text-center">
          <p className="font-heading text-lg font-bold text-brand-navy">No providers found</p>
          <p className="mt-1 text-sm text-brand-muted">
            Try increasing your search radius or clearing some filters.
          </p>
        </div>
      ) : data ? (
        viewMode === 'map' ? (
          <ProviderMap
            providers={data.items}
            center={latitude !== null && longitude !== null ? [latitude, longitude] : undefined}
            heightClass="h-[520px]"
          />
        ) : (
          <>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {data.items.map((provider) => (
                <ProviderCard key={provider.id} provider={provider} />
              ))}
            </div>

            {data.total_pages > 1 && (
              <div className="flex items-center justify-center gap-3 pt-4">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </Button>
                <span className="text-xs font-medium text-brand-muted">
                  Page {data.page} of {data.total_pages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= data.total_pages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )
      ) : null}
    </div>
  );
}
