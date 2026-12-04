import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Bookmark,
  CheckCircle2,
  Flag,
  MapPin,
  MessageCircle,
  Phone,
  Star,
  Wrench,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ProviderMap } from '@/components/maps/ProviderMap';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { apiClient } from '@/services/apiClient';
import { useAuthStore } from '@/store/authStore';
import type { ProviderDetail, ReviewItem } from '@/types/api';
import { buildRentalEnquiryMessage, buildTelLink, buildWhatsAppLink } from '@/utils/contact';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function ProviderDetailsPage() {
  const { providerId } = useParams<{ providerId: string }>();
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const { data: provider, isLoading } = useQuery({
    queryKey: ['provider', providerId],
    queryFn: async () => {
      const res = await apiClient.get<ProviderDetail>(`/providers/${providerId}`);
      return res.data;
    },
    enabled: Boolean(providerId),
  });

  const { data: reviews } = useQuery({
    queryKey: ['provider-reviews', providerId],
    queryFn: async () => {
      const res = await apiClient.get<ReviewItem[]>(`/providers/${providerId}/reviews`);
      return res.data;
    },
    enabled: Boolean(providerId),
  });

  useEffect(() => {
    if (providerId) {
      apiClient
        .post(`/providers/${providerId}/contact-interactions`, null, {
          params: { interaction_type: 'profile_view' },
        })
        .catch(() => {});
    }
  }, [providerId]);

  const toggleSaveMutation = useMutation({
    mutationFn: async () => {
      if (provider?.is_saved) {
        await apiClient.delete(`/saved-providers/${providerId}`);
      } else {
        await apiClient.post(`/saved-providers/${providerId}`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['provider', providerId] });
      queryClient.invalidateQueries({ queryKey: ['saved-providers'] });
    },
  });

  const reviewMutation = useMutation({
    mutationFn: async () => {
      await apiClient.post(`/providers/${providerId}/reviews`, { rating, comment });
    },
    onSuccess: () => {
      setComment('');
      setFeedbackMsg('Thank you! Your review has been published.');
      queryClient.invalidateQueries({ queryKey: ['provider-reviews', providerId] });
      queryClient.invalidateQueries({ queryKey: ['provider', providerId] });
    },
    onError: (err: any) => {
      setFeedbackMsg(err?.response?.data?.error?.message || 'Unable to submit review.');
    },
  });

  if (isLoading) {
    return <div className="mx-auto max-w-5xl px-4 py-12 text-sm text-[#5C626E]">Loading...</div>;
  }

  if (!provider) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 text-sm text-[#E42527]">
        Service provider not found.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 space-y-8">
      {/* Header Card */}
      <div className="rounded-[6px] border border-[#E3E6EC] bg-white p-6 shadow-zoho-card sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-heading text-2xl font-bold text-[#010101] sm:text-3xl">
                {provider.business_name}
              </h1>
              {provider.verification_status === 'approved' && (
                <Badge variant="info">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Verified Provider
                </Badge>
              )}
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-[#5C626E]">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-4 w-4 text-[#056CB8]" />
                {provider.business_address}, {provider.city}, {provider.state} -{' '}
                {provider.postal_code}
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-[#010101]">
                <Star className="h-4 w-4 fill-[#FED600] text-[#EAB308]" />
                {provider.average_rating.toFixed(1)} ({provider.review_count} reviews)
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {user && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => toggleSaveMutation.mutate()}
              >
                <Bookmark
                  className={`h-4 w-4 ${provider.is_saved ? 'fill-[#056CB8] text-[#056CB8]' : ''}`}
                />
                {provider.is_saved ? 'Saved' : 'Save Provider'}
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                if (!user) return;
                apiClient
                  .post(`/providers/${provider.id}/report`, null, {
                    params: { reason: 'Inaccurate listing information' },
                  })
                  .then(() => setFeedbackMsg('Listing reported for administrator review.'));
              }}
            >
              <Flag className="h-4 w-4" />
              Report
            </Button>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#333333]">
          {provider.business_description}
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <a
            href={buildTelLink(provider.contact_number)}
            className="inline-flex items-center gap-2 rounded-[4px] bg-[#056CB8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#045796]"
          >
            <Phone className="h-4 w-4" />
            Call {provider.contact_number}
          </a>
          <a
            href={buildWhatsAppLink(
              provider.whatsapp_number || provider.contact_number,
              buildRentalEnquiryMessage(),
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-[4px] bg-[#089949] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#077F3D]"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp Enquiry
          </a>
          <Link to={`/continue-journey?fromProvider=${provider.id}`}>
            <Button variant="outline">Need Backup Cab / Rental?</Button>
          </Link>
        </div>
      </div>

      {/* Services & Map */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-[6px] border border-[#E3E6EC] bg-white p-6 shadow-sm">
            <h2 className="font-heading text-lg font-bold text-[#010101]">Supported Services</h2>
            <div className="mt-4 space-y-3">
              {provider.services.map((svc) => (
                <div
                  key={svc.id}
                  className="flex items-start justify-between gap-4 rounded-[4px] border border-[#E3E6EC] bg-[#F8F9FB] p-3.5"
                >
                  <div>
                    <p className="font-semibold text-[#010101] text-sm">{svc.service_name}</p>
                    {svc.description && (
                      <p className="mt-0.5 text-xs text-[#5C626E]">{svc.description}</p>
                    )}
                    {svc.supports_on_site_service && (
                      <Badge variant="teal" className="mt-2">
                        <Wrench className="h-3 w-3" /> On-site repair supported
                      </Badge>
                    )}
                  </div>
                  {svc.indicative_price !== null && svc.indicative_price !== undefined && (
                    <span className="shrink-0 text-xs font-bold text-[#010101]">
                      From ₹{svc.indicative_price}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Reviews */}
          <div className="rounded-[6px] border border-[#E3E6EC] bg-white p-6 space-y-5 shadow-sm">
            <h2 className="font-heading text-lg font-bold text-[#010101]">
              Customer Reviews ({provider.review_count})
            </h2>

            {user && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  reviewMutation.mutate();
                }}
                className="rounded-[4px] border border-[#E3E6EC] bg-[#F8F9FB] p-4 space-y-3"
              >
                <div className="flex items-center gap-3">
                  <label className="text-xs font-semibold text-[#010101]">Your Rating:</label>
                  <select
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="rounded-[4px] border border-[#D5DCE6] bg-white px-2.5 py-1 text-xs"
                  >
                    {[5, 4, 3, 2, 1].map((r) => (
                      <option key={r} value={r}>
                        {r} Stars
                      </option>
                    ))}
                  </select>
                </div>
                <textarea
                  rows={2}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your experience with this provider..."
                  className="w-full rounded-[4px] border border-[#D5DCE6] bg-white p-2.5 text-sm"
                />
                <Button type="submit" size="sm" disabled={reviewMutation.isPending}>
                  Submit Review
                </Button>
                {feedbackMsg && <p className="text-xs text-[#056CB8]">{feedbackMsg}</p>}
              </form>
            )}

            <div className="space-y-3">
              {reviews && reviews.length > 0 ? (
                reviews.map((rev) => (
                  <div key={rev.id} className="border-b border-[#E3E6EC] pb-3 last:border-0">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#010101]">{rev.customer_name}</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#854D0E]">
                        <Star className="h-3.5 w-3.5 fill-[#FED600] text-[#EAB308]" />
                        {rev.rating}/5
                      </span>
                    </div>
                    {rev.comment && <p className="mt-1 text-sm text-[#5C626E]">{rev.comment}</p>}
                  </div>
                ))
              ) : (
                <p className="text-sm text-[#5C626E]">No reviews yet.</p>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <ProviderMap
            providers={[provider]}
            center={[provider.latitude, provider.longitude]}
            zoom={13}
            heightClass="h-[300px]"
          />

          <div className="rounded-[6px] border border-[#E3E6EC] bg-white p-6 shadow-sm">
            <h3 className="font-heading text-base font-bold text-[#010101]">Operating Hours</h3>
            {provider.operating_hours.length > 0 ? (
              <ul className="mt-3 space-y-2 text-xs">
                {provider.operating_hours.map((oh) => (
                  <li key={oh.day_of_week} className="flex justify-between">
                    <span className="font-medium text-[#333333]">{DAYS[oh.day_of_week]}</span>
                    <span className="text-[#5C626E]">
                      {oh.is_closed ? 'Closed' : `${oh.opening_time} - ${oh.closing_time}`}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-xs text-[#5C626E]">
                Operating hours not specified. Contact provider directly.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
