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
    <div className="group flex flex-col justify-between rounded-[6px] border border-[#E3E6EC] bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#056CB8] hover:shadow-zoho-card">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={`/providers/${provider.id}`}
                className="font-heading text-[17px] font-bold text-[#010101] hover:text-[#056CB8]"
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
            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#5C626E]">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#056CB8]" />
                {provider.city}
                {provider.distance_km !== null && provider.distance_km !== undefined
                  ? ` · ${provider.distance_km} km away`
                  : ''}
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-[#010101]">
                <Star className="h-3.5 w-3.5 fill-[#FED600] text-[#EAB308]" />
                {provider.average_rating > 0 ? provider.average_rating.toFixed(1) : 'New'} (
                {provider.review_count})
              </span>
            </div>
          </div>

          <Badge variant={avail.variant}>{avail.label}</Badge>
        </div>

        <p className="mt-3 line-clamp-2 text-[13px] leading-relaxed text-[#5C626E]">
          {provider.business_description}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {provider.supports_on_site_service && (
            <Badge variant="teal">
              <Wrench className="h-3 w-3" />
              On-site repair supported
            </Badge>
          )}
          {provider.categories.slice(0, 3).map((cat) => (
            <Badge key={cat}>{cat}</Badge>
          ))}
        </div>

        {provider.is_availability_stale && (
          <p className="mt-2 text-[11px] text-[#854D0E]">
            Availability status has not been updated recently — please confirm via call.
          </p>
        )}
      </div>

      <div className="mt-4 border-t border-[#E3E6EC] pt-3">
        {latitude !== null && longitude !== null && (
          <label className="mb-2.5 flex cursor-pointer items-center gap-2 text-xs text-[#5C626E]">
            <input
              type="checkbox"
              checked={shareCoords}
              onChange={(e) => setShareCoords(e.target.checked)}
              className="rounded-[2px] border-[#D5DCE6] text-[#056CB8] focus:ring-[#056CB8]"
            />
            Include my GPS coordinates in WhatsApp message
          </label>
        )}

        <div className="flex items-center gap-2">
          <a
            href={buildTelLink(provider.contact_number)}
            onClick={() => trackInteraction('call')}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[4px] bg-[#056CB8] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#045796]"
          >
            <Phone className="h-3.5 w-3.5" />
            Call
          </a>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackInteraction('whatsapp')}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[4px] bg-[#089949] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#077F3D]"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            WhatsApp
          </a>
          <Link
            to={`/providers/${provider.id}`}
            className="inline-flex items-center justify-center rounded-[4px] border border-[#D5DCE6] bg-white px-3 py-2 text-xs font-semibold text-[#010101] transition hover:border-[#056CB8] hover:text-[#056CB8]"
          >
            Details
          </Link>
        </div>
      </div>
    </div>
  );
}
