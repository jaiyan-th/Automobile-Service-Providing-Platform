import { useQuery } from '@tanstack/react-query';
import {
  AlertTriangle,
  BatteryCharging,
  Car,
  CircleDot,
  KeyRound,
  PhoneCall,
  ShieldAlert,
  Truck,
  Wrench,
} from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router-dom';
import { LocationPicker } from '@/components/common/LocationPicker';
import { ProviderCard } from '@/components/common/ProviderCard';
import { Button } from '@/components/ui/Button';
import { ProviderCardSkeleton } from '@/components/ui/Skeleton';
import { apiClient } from '@/services/apiClient';
import { useLocationStore } from '@/store/locationStore';
import type { PaginatedResponse, ProviderCard as ProviderCardType } from '@/types/api';

const PROBLEMS = [
  { id: 'tyre_puncture', label: 'Tyre Puncture', icon: CircleDot },
  { id: 'battery_failure', label: 'Battery Failure', icon: BatteryCharging },
  { id: 'engine_breakdown', label: 'Engine Breakdown', icon: ShieldAlert },
  { id: 'starting_issue', label: 'Starting Issue', icon: KeyRound },
  { id: 'towing', label: 'Towing & Recovery', icon: Truck },
  { id: '', label: 'Other Mechanical Repairs', icon: Wrench },
];

export function RoadsidePage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const { latitude, longitude } = useLocationStore();

  const [selectedProblem, setSelectedProblem] = useState(searchParams.get('problem') || 'tyre_puncture');
  const [onSiteOnly, setOnSiteOnly] = useState(true);

  const selectedLabel = PROBLEMS.find((p) => p.id === selectedProblem)?.label || 'Roadside Issue';

  const { data, isLoading } = useQuery({
    queryKey: ['roadside', selectedProblem, onSiteOnly, latitude, longitude],
    queryFn: async () => {
      const endpoint = latitude !== null && longitude !== null ? '/providers/nearby' : '/providers';
      const params: Record<string, any> = {
        category: 'roadside-assistance',
        on_site_only: onSiteOnly,
        sort_by: latitude !== null ? 'distance' : 'availability',
        page_size: 12,
      };
      if (selectedProblem) params.problem_type = selectedProblem;
      if (latitude !== null && longitude !== null) {
        params.lat = latitude;
        params.lng = longitude;
        params.radius_km = 30;
      }
      const res = await apiClient.get<PaginatedResponse<ProviderCardType>>(endpoint, { params });
      return res.data;
    },
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      {/* Safety Banner */}
      <div className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-900 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-brand-emergency" />
          <p className="text-xs font-medium leading-relaxed sm:text-sm">
            {t('roadside.safetyBanner')}
          </p>
        </div>
        <a
          href="tel:112"
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-brand-emergency px-4 py-2 text-xs font-bold text-white"
        >
          <PhoneCall className="h-4 w-4" />
          Call 112
        </a>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-brand-navy sm:text-3xl">
            {t('roadside.title')}
          </h1>
          <p className="mt-1 text-sm text-brand-muted">{t('roadside.subtitle')}</p>
        </div>
        <LocationPicker />
      </div>

      {/* Large Touch-Target Problem Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {PROBLEMS.map((prob) => {
          const Icon = prob.icon;
          const active = selectedProblem === prob.id;
          return (
            <button
              key={prob.label}
              type="button"
              onClick={() => setSelectedProblem(prob.id)}
              className={`flex flex-col items-center justify-center gap-2 rounded-2xl border p-4 text-center transition ${
                active
                  ? 'border-brand-blue bg-blue-50 text-brand-blue ring-2 ring-brand-blue/20'
                  : 'border-brand-border bg-white text-brand-text hover:bg-slate-50'
              }`}
            >
              <Icon className="h-6 w-6" />
              <span className="text-xs font-semibold">{prob.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between rounded-xl border border-brand-border bg-white px-4 py-3 text-sm">
        <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-brand-navy">
          <input
            type="checkbox"
            checked={onSiteOnly}
            onChange={(e) => setOnSiteOnly(e.target.checked)}
            className="h-4 w-4 rounded text-brand-blue"
          />
          Only show mechanics who travel to my location (On-site repair)
        </label>
        <span className="text-xs text-brand-muted">
          {data ? `${data.total} providers found` : ''}
        </span>
      </div>

      {isLoading ? (
        <div className="grid gap-5 md:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <ProviderCardSkeleton key={n} />
          ))}
        </div>
      ) : data && data.items.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2">
          {data.items.map((provider) => (
            <ProviderCard
              key={provider.id}
              provider={provider}
              problemLabel={selectedLabel}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-brand-border bg-white p-8 text-center text-sm text-brand-muted">
          No on-site mechanics matched this filter. Try unchecking "On-site repair" or expanding your
          search on the Explore page.
        </div>
      )}

      {/* Continue Your Journey Banner */}
      <div className="flex flex-col items-start justify-between gap-4 rounded-3xl bg-brand-navy p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <div>
          <h2 className="font-heading text-xl font-bold">{t('roadside.continueJourneyTitle')}</h2>
          <p className="mt-1 text-sm text-slate-300">{t('roadside.continueJourneyDesc')}</p>
        </div>
        <Link to="/continue-journey">
          <Button variant="teal" size="lg">
            <Car className="h-5 w-5" />
            {t('roadside.continueJourneyCta')}
          </Button>
        </Link>
      </div>
    </div>
  );
}
