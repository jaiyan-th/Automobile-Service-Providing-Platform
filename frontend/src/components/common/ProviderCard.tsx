import { CheckCircle2, MapPin, MessageCircle, Phone, Star, Wrench } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { apiClient } from '@/services/apiClient';
import { useLocationStore } from '@/store/locationStore';
import type { ProviderCard as ProviderCardType } from '@/types/api';
import {
  buildRentalEnquiryMessage,
  buildRoadsideEnquiryMessage,
  buildTelLink,
  buildWhatsAppLink,
} from '@/utils/contact';

interface ProviderCardProps {
  provider: ProviderCardType;
  problemLabel?: string;
}

const availabilityBadgeMap: Record<
  string,
  { label: string; variant: 'success' | 'warning' | 'danger' | 'default' }
> = {
  available: { label: 'Available', variant: 'success' },
  busy: { label: 'Busy', variant: 'warning' },
  unavailable: { label: 'Unavailable', variant: 'danger' },
  unknown: { label: 'Confirm Availability', variant: 'default' },
};

export function ProviderCard({ provider, problemLabel }: ProviderCardProps) {
  const { latitude, longitude } = useLocationStore();
  const [shareCoords, setShareCoords] = useState(false);

  const avail = availabilityBadgeMap[provider.availability_status] || availabilityBadgeMap.unknown;
  const isRoadside = provider.supports_on_site_service || Boolean(problemLabel);
  const waMessage = isRoadside
    ? buildRoadsideEnquiryMessage(problemLabel)
    : buildRentalEnquiryMessage();

  const whatsappUrl = buildWhatsAppLink(
    provider.whatsapp_number || provider.contact_number,
    waMessage,
    shareCoords && latitude !== null && longitude !== null
      ? { lat: latitude, lng: longitude }
      : null,
  );

  const trackInteraction = (type: 'call' | 'whatsapp') => {
    apiClient
      .post(`/providers/${provider.id}/contact-interactions`, null, {
        params: { interaction_type: type },
      })
      .catch(() => {});
  };

  return (
    <div className="group flex flex-col justify-between rounded-2xl border border-[#E3E3E3] bg-white p-4 shadow-sm transition-all duration-200 hover:border-[#1F1F1F] hover:shadow-rc-card">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={`/providers/${provider.id}`}
                className="font-heading text-[16px] font-bold text-[#171717] hover:underline"
              >
                {provider.business_name}
              </Link>
              {provider.verification_status === 'approved' && (
                <Badge variant="info">
                  <CheckCircle2 className="h-3 w-3" />
                  Verified
                </Badge>
              )}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#636363]">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#7C8A1B]" />
                {provider.city}
                {provider.distance_km !== null && provider.distance_km !== undefined
                  ? ` · ${provider.distance_km} km away`
                  : ''}
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-[#171717]">
                <Star className="h-3.5 w-3.5 fill-[#E7FE54] text-[#7C8A1B]" />
                {provider.average_rating > 0 ? provider.average_rating.toFixed(1) : 'New'} (
                {provider.review_count})
              </span>
            </div>
          </div>

          <Badge variant={avail.variant}>{avail.label}</Badge>
        </div>

        <p className="mt-2.5 line-clamp-2 text-[13px] leading-relaxed text-[#636363]">
          {provider.business_description}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {provider.supports_on_site_service && (
            <Badge variant="teal">
              <Wrench className="h-3 w-3" />
              On-site repair
            </Badge>
          )}
          {provider.categories.slice(0, 2).map((cat) => (
            <Badge key={cat}>{cat}</Badge>
          ))}
        </div>

        {provider.is_availability_stale && (
          <p className="mt-2 text-[11px] text-[#7C8A1B]">
            Availability status has not been updated recently — please confirm via call.
          </p>
        )}
      </div>

      <div className="mt-4 border-t border-[#E3E3E3] pt-3">
        {latitude !== null && longitude !== null && (
          <label className="mb-2.5 flex cursor-pointer items-center gap-2 text-xs text-[#636363]">
            <input
              type="checkbox"
              checked={shareCoords}
              onChange={(e) => setShareCoords(e.target.checked)}
              className="rounded border-[#B9B9B9] text-[#1F1F1F] focus:ring-[#1F1F1F]"
            />
            Include GPS coordinates in WhatsApp
          </label>
        )}

        <div className="flex items-center gap-2">
          <a
            href={buildTelLink(provider.contact_number)}
            onClick={() => trackInteraction('call')}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#1F1F1F] px-3 py-2 font-poppins text-xs font-semibold text-[#E7FE54] transition hover:bg-black"
          >
            <Phone className="h-3.5 w-3.5" />
            Call
          </a>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackInteraction('whatsapp')}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#E7FE54] px-3 py-2 font-poppins text-xs font-semibold text-[#171717] border border-[#7C8A1B]/30 transition hover:bg-[#dbf53b]"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            WhatsApp
          </a>
          <Link
            to={`/providers/${provider.id}`}
            className="inline-flex items-center justify-center rounded-xl border border-[#B9B9B9] bg-white px-3 py-2 font-poppins text-xs font-semibold text-[#171717] transition hover:bg-[#F6F8EA]"
          >
            Details
          </Link>
        </div>
      </div>
    </div>
  );
}
