export type UserRole = 'customer' | 'provider' | 'admin';

export type AvailabilityStatus = 'available' | 'busy' | 'unavailable' | 'unknown';
export type VerificationStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

export interface UserSummary {
  id: string;
  full_name: string;
  email: string;
  phone_number: string;
  role: UserRole;
  is_active: boolean;
  is_email_verified: boolean;
  preferred_language: string;
}

export interface AuthTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  user: UserSummary;
}

export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  is_active: boolean;
}

export interface ProviderServiceItem {
  id: string;
  provider_id: string;
  category_id: string;
  category_slug?: string | null;
  category_name?: string | null;
  service_name: string;
  description: string;
  problem_type?: string | null;
  supports_on_site_service: boolean;
  indicative_price?: number | null;
  is_active: boolean;
}

export interface ProviderCard {
  id: string;
  business_name: string;
  business_description: string;
  contact_number: string;
  whatsapp_number?: string | null;
  business_address: string;
  city: string;
  state: string;
  postal_code: string;
  latitude: number;
  longitude: number;
  service_radius_km: number;
  availability_status: AvailabilityStatus;
  availability_updated_at?: string | null;
  is_availability_stale: boolean;
  verification_status: VerificationStatus;
  image_url?: string | null;
  distance_km?: number | null;
  average_rating: number;
  review_count: number;
  supports_on_site_service: boolean;
  categories: string[];
  services: ProviderServiceItem[];
}

export interface OperatingHoursItem {
  day_of_week: number;
  opening_time?: string | null;
  closing_time?: string | null;
  is_closed: boolean;
}

export interface ProviderDetail extends ProviderCard {
  operating_hours: OperatingHoursItem[];
  rating_distribution: Record<number, number>;
  is_saved: boolean;
}

export interface VehicleItem {
  id: string;
  provider_id: string;
  provider_name?: string | null;
  provider_city?: string | null;
  provider_contact_number?: string | null;
  provider_whatsapp_number?: string | null;
  provider_verification_status?: string | null;
  vehicle_name: string;
  vehicle_type: string;
  seating_capacity: number;
  transmission_type: string;
  rental_type: string;
  indicative_hourly_price?: number | null;
  indicative_daily_price?: number | null;
  image_url?: string | null;
  availability_status: string;
  distance_km?: number | null;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface ReviewItem {
  id: string;
  customer_id: string;
  customer_name: string;
  provider_id: string;
  rating: number;
  comment: string;
  created_at: string;
  updated_at: string;
}
