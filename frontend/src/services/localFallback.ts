import type { AxiosRequestConfig, AxiosResponse } from 'axios';
import type {
  AuthTokenResponse,
  ProviderDetail,
  ReviewItem,
  ServiceCategory,
  UserSummary,
  VehicleItem,
} from '@/types/api';

const STORAGE_USERS_KEY = 'roadconnect_local_users';
const STORAGE_SESSION_KEY = 'roadconnect_local_session';
const STORAGE_SAVED_KEY = 'roadconnect_local_saved';
const STORAGE_REVIEWS_KEY = 'roadconnect_local_reviews';
const STORAGE_PARTNER_PROFILE_KEY = 'roadconnect_local_partner_profile';

interface StoredUser {
  user: UserSummary;
  password: string;
}

const CATEGORIES: ServiceCategory[] = [
  {
    id: 'cat-rentals',
    name: 'Car Rentals',
    slug: 'car-rentals',
    description: 'Self-drive and chauffeur-driven rental vehicles',
    icon: 'car',
    is_active: true,
  },
  {
    id: 'cat-cabs',
    name: 'Cab Services',
    slug: 'cab-services',
    description: 'Local and outstation cab providers',
    icon: 'navigation',
    is_active: true,
  },
  {
    id: 'cat-roadside',
    name: 'Roadside Assistance',
    slug: 'roadside-assistance',
    description: 'On-site breakdown, puncture, battery, and towing mechanics',
    icon: 'wrench',
    is_active: true,
  },
  {
    id: 'cat-repairs',
    name: 'Automobile Repair Shops',
    slug: 'repair-shops',
    description: 'Verified service workshops along travel corridors',
    icon: 'shield',
    is_active: true,
  },
];

const SEED_PROVIDERS: ProviderDetail[] = [
  {
    id: 'prov-1',
    business_name: 'Kovai Highway Mobile Mechanics',
    business_description:
      '24/7 on-site tyre puncture repair, battery jump-start, and emergency mechanical support along Mettupalayam – Ooty & Coimbatore corridors.',
    contact_number: '+919876543210',
    whatsapp_number: '+919876543210',
    business_address: '42 Ooty Main Road, Black Thunder Junction',
    city: 'Mettupalayam',
    state: 'Tamil Nadu',
    postal_code: '641301',
    latitude: 11.2995,
    longitude: 76.9355,
    service_radius_km: 30,
    availability_status: 'available',
    availability_updated_at: new Date().toISOString(),
    is_availability_stale: false,
    verification_status: 'approved',
    average_rating: 4.8,
    review_count: 34,
    supports_on_site_service: true,
    categories: ['roadside-assistance', 'repair-shops'],
    services: [
      {
        id: 'svc-1',
        provider_id: 'prov-1',
        category_id: 'cat-roadside',
        category_slug: 'roadside-assistance',
        category_name: 'Roadside Assistance',
        service_name: 'On-Site Tyre Puncture & Tube Repair',
        description: 'Mobile compressor and tubeless/tube puncture repair at your breakdown spot.',
        problem_type: 'tyre_puncture',
        supports_on_site_service: true,
        indicative_price: 450,
        is_active: true,
      },
      {
        id: 'svc-2',
        provider_id: 'prov-1',
        category_id: 'cat-roadside',
        category_slug: 'roadside-assistance',
        category_name: 'Roadside Assistance',
        service_name: 'Battery Jump-Start & Replacement',
        description: '12V jump-start and on-spot alternator check.',
        problem_type: 'battery_failure',
        supports_on_site_service: true,
        indicative_price: 600,
        is_active: true,
      },
      {
        id: 'svc-3',
        provider_id: 'prov-1',
        category_id: 'cat-roadside',
        category_slug: 'roadside-assistance',
        category_name: 'Roadside Assistance',
        service_name: 'Engine Overheating & Starting Diagnostics',
        description: 'On-site coolant, starter motor, and breakdown recovery.',
        problem_type: 'engine_breakdown',
        supports_on_site_service: true,
        indicative_price: 900,
        is_active: true,
      },
    ],
    operating_hours: [
      { day_of_week: 0, opening_time: '06:00', closing_time: '23:00', is_closed: false },
      { day_of_week: 1, opening_time: '06:00', closing_time: '23:00', is_closed: false },
      { day_of_week: 2, opening_time: '06:00', closing_time: '23:00', is_closed: false },
      { day_of_week: 3, opening_time: '06:00', closing_time: '23:00', is_closed: false },
      { day_of_week: 4, opening_time: '06:00', closing_time: '23:00', is_closed: false },
      { day_of_week: 5, opening_time: '06:00', closing_time: '23:30', is_closed: false },
      { day_of_week: 6, opening_time: '07:00', closing_time: '22:00', is_closed: false },
    ],
    rating_distribution: { 5: 28, 4: 5, 3: 1, 2: 0, 1: 0 },
    is_saved: false,
  },
  {
    id: 'prov-2',
    business_name: 'Nilgiri Drive Rentals & Cabs',
    business_description:
      'Verified family SUVs, 7-seater Innova Crystas, hatchbacks, and experienced hill-station cab drivers for Coimbatore, Mettupalayam, and Ooty.',
    contact_number: '+919842211223',
    whatsapp_number: '+919842211223',
    business_address: '118 Avinashi Road, Peelamedu',
    city: 'Coimbatore',
    state: 'Tamil Nadu',
    postal_code: '641004',
    latitude: 11.0247,
    longitude: 77.0028,
    service_radius_km: 50,
    availability_status: 'available',
    availability_updated_at: new Date().toISOString(),
    is_availability_stale: false,
    verification_status: 'approved',
    average_rating: 4.9,
    review_count: 52,
    supports_on_site_service: false,
    categories: ['car-rentals', 'cab-services'],
    services: [
      {
        id: 'svc-4',
        provider_id: 'prov-2',
        category_id: 'cat-rentals',
        category_slug: 'car-rentals',
        category_name: 'Car Rentals',
        service_name: 'Self-Drive & Chauffeur SUV Rentals',
        description: 'Well-maintained 5-seater and 7-seater family vehicles.',
        supports_on_site_service: false,
        indicative_price: 2400,
        is_active: true,
      },
      {
        id: 'svc-5',
        provider_id: 'prov-2',
        category_id: 'cat-cabs',
        category_slug: 'cab-services',
        category_name: 'Cab Services',
        service_name: 'Coimbatore Airport & Ooty Outstation Cabs',
        description: 'On-time airport transfers and hill-station packages.',
        supports_on_site_service: false,
        indicative_price: 1800,
        is_active: true,
      },
    ],
    operating_hours: [
      { day_of_week: 0, opening_time: '05:30', closing_time: '23:00', is_closed: false },
      { day_of_week: 1, opening_time: '05:30', closing_time: '23:00', is_closed: false },
      { day_of_week: 2, opening_time: '05:30', closing_time: '23:00', is_closed: false },
      { day_of_week: 3, opening_time: '05:30', closing_time: '23:00', is_closed: false },
      { day_of_week: 4, opening_time: '05:30', closing_time: '23:00', is_closed: false },
      { day_of_week: 5, opening_time: '05:30', closing_time: '23:30', is_closed: false },
      { day_of_week: 6, opening_time: '05:30', closing_time: '23:30', is_closed: false },
    ],
    rating_distribution: { 5: 46, 4: 5, 3: 1, 2: 0, 1: 0 },
    is_saved: false,
  },
  {
    id: 'prov-3',
    business_name: 'Madurai Express Recovery & Towing',
    business_description:
      'Flatbed towing, starting issue diagnostics, and on-site electrical repair for highway breakdowns.',
    contact_number: '+919443322110',
    whatsapp_number: '+919443322110',
    business_address: '78 Bypass Road, Kalavasal',
    city: 'Madurai',
    state: 'Tamil Nadu',
    postal_code: '625016',
    latitude: 9.9252,
    longitude: 78.1198,
    service_radius_km: 45,
    availability_status: 'available',
    availability_updated_at: new Date().toISOString(),
    is_availability_stale: false,
    verification_status: 'approved',
    average_rating: 4.7,
    review_count: 19,
    supports_on_site_service: true,
    categories: ['roadside-assistance', 'repair-shops'],
    services: [
      {
        id: 'svc-6',
        provider_id: 'prov-3',
        category_id: 'cat-roadside',
        category_slug: 'roadside-assistance',
        category_name: 'Roadside Assistance',
        service_name: '24/7 Flatbed Towing & Recovery',
        description: 'Safe vehicle towing to nearest authorized workshop.',
        problem_type: 'towing',
        supports_on_site_service: true,
        indicative_price: 2200,
        is_active: true,
      },
      {
        id: 'svc-7',
        provider_id: 'prov-3',
        category_id: 'cat-roadside',
        category_slug: 'roadside-assistance',
        category_name: 'Roadside Assistance',
        service_name: 'Ignition & Starting Issue Repair',
        description: 'On-spot starter relay, fuse, and fuel pump checks.',
        problem_type: 'starting_issue',
        supports_on_site_service: true,
        indicative_price: 750,
        is_active: true,
      },
    ],
    operating_hours: [],
    rating_distribution: { 5: 14, 4: 4, 3: 1, 2: 0, 1: 0 },
    is_saved: false,
  },
  {
    id: 'prov-4',
    business_name: 'Chennai Coastal Cabs & Fleet',
    business_description:
      'Verified sedan, Innova, and Tempo Traveller rentals plus 24-hour airport & outstation cab services.',
    contact_number: '+919840055667',
    whatsapp_number: '+919840055667',
    business_address: '15 Mount Road, Guindy',
    city: 'Chennai',
    state: 'Tamil Nadu',
    postal_code: '600032',
    latitude: 13.0827,
    longitude: 80.2707,
    service_radius_km: 60,
    availability_status: 'available',
    availability_updated_at: new Date().toISOString(),
    is_availability_stale: false,
    verification_status: 'approved',
    average_rating: 4.6,
    review_count: 28,
    supports_on_site_service: false,
    categories: ['car-rentals', 'cab-services'],
    services: [
      {
        id: 'svc-8',
        provider_id: 'prov-4',
        category_id: 'cat-cabs',
        category_slug: 'cab-services',
        category_name: 'Cab Services',
        service_name: 'Chennai Outstation & Local Cabs',
        description: 'AC sedans and MPVs with verified drivers.',
        supports_on_site_service: false,
        indicative_price: 1500,
        is_active: true,
      },
    ],
    operating_hours: [],
    rating_distribution: { 5: 20, 4: 6, 3: 2, 2: 0, 1: 0 },
    is_saved: false,
  },
];

const SEED_VEHICLES: VehicleItem[] = [
  {
    id: 'veh-1',
    provider_id: 'prov-2',
    provider_name: 'Nilgiri Drive Rentals & Cabs',
    provider_city: 'Coimbatore',
    provider_contact_number: '+919842211223',
    provider_whatsapp_number: '+919842211223',
    provider_verification_status: 'approved',
    vehicle_name: 'Toyota Innova Crysta',
    vehicle_type: 'mpv',
    seating_capacity: 7,
    transmission_type: 'Manual',
    rental_type: 'chauffeur_driven',
    indicative_daily_price: 3200,
    indicative_hourly_price: 450,
    availability_status: 'available',
  },
  {
    id: 'veh-2',
    provider_id: 'prov-2',
    provider_name: 'Nilgiri Drive Rentals & Cabs',
    provider_city: 'Coimbatore',
    provider_contact_number: '+919842211223',
    provider_whatsapp_number: '+919842211223',
    provider_verification_status: 'approved',
    vehicle_name: 'Maruti Suzuki Swift',
    vehicle_type: 'hatchback',
    seating_capacity: 5,
    transmission_type: 'Manual',
    rental_type: 'self_drive',
    indicative_daily_price: 1600,
    indicative_hourly_price: 250,
    availability_status: 'available',
  },
  {
    id: 'veh-3',
    provider_id: 'prov-4',
    provider_name: 'Chennai Coastal Cabs & Fleet',
    provider_city: 'Chennai',
    provider_contact_number: '+919840055667',
    provider_whatsapp_number: '+919840055667',
    provider_verification_status: 'approved',
    vehicle_name: 'Honda City ZX',
    vehicle_type: 'sedan',
    seating_capacity: 5,
    transmission_type: 'Automatic',
    rental_type: 'self_drive',
    indicative_daily_price: 2400,
    indicative_hourly_price: 350,
    availability_status: 'available',
  },
  {
    id: 'veh-4',
    provider_id: 'prov-4',
    provider_name: 'Chennai Coastal Cabs & Fleet',
    provider_city: 'Chennai',
    provider_contact_number: '+919840055667',
    provider_whatsapp_number: '+919840055667',
    provider_verification_status: 'approved',
    vehicle_name: 'Force Tempo Traveller 12-Seater',
    vehicle_type: 'tempo_traveller',
    seating_capacity: 12,
    transmission_type: 'Manual',
    rental_type: 'chauffeur_driven',
    indicative_daily_price: 4800,
    availability_status: 'available',
  },
];

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return Number((R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1));
}

function loadUsers(): StoredUser[] {
  try {
    const raw = localStorage.getItem(STORAGE_USERS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return [];
}

function saveUsers(users: StoredUser[]) {
  localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users));
}

function loadSession(): AuthTokenResponse | null {
  try {
    const raw = localStorage.getItem(STORAGE_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveSession(session: AuthTokenResponse | null) {
  if (!session) localStorage.removeItem(STORAGE_SESSION_KEY);
  else localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(session));
}

function loadSavedIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_SAVED_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function loadReviews(): ReviewItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_REVIEWS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function ok<T>(data: T, config: AxiosRequestConfig): AxiosResponse<T> {
  return {
    data,
    status: 200,
    statusText: 'OK',
    headers: {},
    config: config as any,
  };
}

function fail(status: number, message: string) {
  const err: any = new Error(message);
  err.response = { status, data: { error: { message } } };
  return Promise.reject(err);
}

export async function handleLocalFallback(config: AxiosRequestConfig): Promise<AxiosResponse> {
  const method = (config.method || 'get').toLowerCase();
  const rawUrl = (config.url || '').split('?')[0];
  const path = rawUrl.startsWith('/') ? rawUrl : `/${rawUrl}`;
  const params = (config.params || {}) as Record<string, any>;
  const body =
    typeof config.data === 'string' ? JSON.parse(config.data || '{}') : config.data || {};

  // AUTH
  if (method === 'post' && path === '/auth/register') {
    const users = loadUsers();
    const email = String(body.email || '').toLowerCase();
    if (users.some((u) => u.user.email.toLowerCase() === email)) {
      return fail(400, 'An account with this email already exists.');
    }
    const newUser: UserSummary = {
      id: `user-${Date.now()}`,
      full_name: body.full_name || 'RoadConnect User',
      email,
      phone_number: body.phone_number || '+919876543210',
      role: body.role || 'customer',
      is_active: true,
      is_email_verified: true,
      preferred_language: 'en',
    };
    users.push({ user: newUser, password: body.password });
    saveUsers(users);
    const session: AuthTokenResponse = {
      access_token: `local-token-${newUser.id}`,
      token_type: 'bearer',
      expires_in: 3600,
      user: newUser,
    };
    saveSession(session);
    return ok(session, config);
  }

  if (method === 'post' && path === '/auth/login') {
    const users = loadUsers();
    const email = String(body.email || '').toLowerCase();
    const found = users.find((u) => u.user.email.toLowerCase() === email);
    if (!found || found.password !== body.password) {
      return fail(401, 'Invalid email or password. Please sign up if you are a new user.');
    }
    const session: AuthTokenResponse = {
      access_token: `local-token-${found.user.id}`,
      token_type: 'bearer',
      expires_in: 3600,
      user: found.user,
    };
    saveSession(session);
    return ok(session, config);
  }

  if (method === 'post' && path === '/auth/refresh') {
    const session = loadSession();
    if (!session) return fail(401, 'Not authenticated');
    return ok(session, config);
  }

  if (method === 'post' && path === '/auth/logout') {
    saveSession(null);
    return ok({ message: 'Logged out' }, config);
  }

  if (method === 'post' && path === '/auth/forgot-password') {
    return ok({ message: 'Password reset instructions sent if the account exists.' }, config);
  }

  if (method === 'post' && path === '/auth/reset-password') {
    return ok({ message: 'Password updated successfully.' }, config);
  }

  if (method === 'post' && path === '/auth/verify-email') {
    return ok({ message: 'Email verified successfully.' }, config);
  }

  // CATEGORIES
  if (method === 'get' && path === '/categories') {
    return ok(CATEGORIES, config);
  }

  // PROVIDERS LIST / NEARBY
  if (method === 'get' && (path === '/providers' || path === '/providers/nearby')) {
    let items = SEED_PROVIDERS.map((p) => ({
      ...p,
      distance_km:
        params.lat !== undefined && params.lng !== undefined
          ? haversineKm(Number(params.lat), Number(params.lng), p.latitude, p.longitude)
          : null,
    }));

    if (params.category) {
      items = items.filter((p) => p.categories.includes(params.category));
    }
    if (params.on_site_only === true || params.on_site_only === 'true') {
      items = items.filter((p) => p.supports_on_site_service);
    }
    if (params.problem_type) {
      items = items.filter((p) =>
        p.services.some((s) => s.problem_type === params.problem_type),
      );
    }
    if (params.availability) {
      items = items.filter((p) => p.availability_status === params.availability);
    }
    if (params.min_rating) {
      items = items.filter((p) => p.average_rating >= Number(params.min_rating));
    }
    if (params.q) {
      const q = String(params.q).toLowerCase();
      items = items.filter(
        (p) =>
          p.business_name.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.business_description.toLowerCase().includes(q) ||
          p.services.some((s) => s.service_name.toLowerCase().includes(q)),
      );
    }

    if (params.sort_by === 'rating') {
      items.sort((a, b) => b.average_rating - a.average_rating);
    } else if (params.sort_by === 'distance') {
      items.sort((a, b) => (a.distance_km ?? 999) - (b.distance_km ?? 999));
    }

    return ok(
      {
        items,
        total: items.length,
        page: 1,
        page_size: Number(params.page_size || 12),
        total_pages: 1,
      },
      config,
    );
  }

  // PROVIDER DETAILS
  const providerMatch = path.match(/^\/providers\/([^/]+)$/);
  if (method === 'get' && providerMatch) {
    const found = SEED_PROVIDERS.find((p) => p.id === providerMatch[1]) || SEED_PROVIDERS[0];
    const saved = loadSavedIds();
    return ok({ ...found, is_saved: saved.includes(found.id) }, config);
  }

  const providerReviewsMatch = path.match(/^\/providers\/([^/]+)\/reviews$/);
  if (providerReviewsMatch) {
    const pid = providerReviewsMatch[1];
    const all = loadReviews();
    if (method === 'get') {
      return ok(
        all.filter((r) => r.provider_id === pid),
        config,
      );
    }
    if (method === 'post') {
      const session = loadSession();
      const newRev: ReviewItem = {
        id: `rev-${Date.now()}`,
        customer_id: session?.user.id || 'guest',
        customer_name: session?.user.full_name || 'Verified Traveller',
        provider_id: pid,
        rating: Number(body.rating || 5),
        comment: body.comment || '',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      all.unshift(newRev);
      localStorage.setItem(STORAGE_REVIEWS_KEY, JSON.stringify(all));
      return ok(newRev, config);
    }
  }

  const providerVehiclesMatch = path.match(/^\/providers\/([^/]+)\/vehicles$/);
  if (method === 'get' && providerVehiclesMatch) {
    return ok(
      SEED_VEHICLES.filter((v) => v.provider_id === providerVehiclesMatch[1]),
      config,
    );
  }

  if (method === 'post' && path.includes('/contact-interactions')) {
    return ok({ ok: true }, config);
  }

  if (method === 'post' && path.endsWith('/report')) {
    return ok({ ok: true }, config);
  }

  // VEHICLES
  if (method === 'get' && path === '/vehicles') {
    let vehicles = [...SEED_VEHICLES];
    if (params.vehicle_type) {
      vehicles = vehicles.filter((v) => v.vehicle_type === params.vehicle_type);
    }
    if (params.rental_type) {
      vehicles = vehicles.filter((v) => v.rental_type === params.rental_type);
    }
    if (params.min_seating) {
      vehicles = vehicles.filter((v) => v.seating_capacity >= Number(params.min_seating));
    }
    return ok(vehicles, config);
  }

  // SAVED PROVIDERS
  if (method === 'get' && path === '/users/me/saved-providers') {
    const saved = loadSavedIds();
    const list = SEED_PROVIDERS.filter((p) => saved.includes(p.id)).map((p) => ({
      provider_id: p.id,
      business_name: p.business_name,
      city: p.city,
      state: p.state,
      availability_status: p.availability_status,
    }));
    return ok(list, config);
  }

  const savedMatch = path.match(/^\/saved-providers\/([^/]+)$/);
  if (savedMatch) {
    const pid = savedMatch[1];
    let saved = loadSavedIds();
    if (method === 'post' && !saved.includes(pid)) saved.push(pid);
    if (method === 'delete') saved = saved.filter((id) => id !== pid);
    localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(saved));
    return ok({ ok: true }, config);
  }

  // USER PROFILE & REVIEWS
  if (method === 'patch' && path === '/users/me') {
    const session = loadSession();
    if (!session) return fail(401, 'Not authenticated');
    const updated: UserSummary = { ...session.user, ...body };
    saveSession({ ...session, user: updated });
    return ok(updated, config);
  }

  if (method === 'delete' && path === '/users/me') {
    saveSession(null);
    return ok({ ok: true }, config);
  }

  if (method === 'get' && path === '/users/me/reviews') {
    const all = loadReviews();
    return ok(
      all.map((r) => ({
        ...r,
        provider_name:
          SEED_PROVIDERS.find((p) => p.id === r.provider_id)?.business_name || 'Provider',
      })),
      config,
    );
  }

  // AI ASSISTANT
  if (method === 'post' && path === '/ai/chat') {
    const msg = String(body.message || '').toLowerCase();
    let matched = SEED_PROVIDERS;
    if (msg.includes('tyre') || msg.includes('puncture')) {
      matched = SEED_PROVIDERS.filter((p) =>
        p.services.some((s) => s.problem_type === 'tyre_puncture'),
      );
    } else if (msg.includes('battery') || msg.includes('starting')) {
      matched = SEED_PROVIDERS.filter((p) =>
        p.services.some(
          (s) => s.problem_type === 'battery_failure' || s.problem_type === 'starting_issue',
        ),
      );
    } else if (msg.includes('7-seater') || msg.includes('rental') || msg.includes('car')) {
      matched = SEED_PROVIDERS.filter((p) => p.categories.includes('car-rentals'));
    } else if (msg.includes('continue') || msg.includes('cab')) {
      matched = SEED_PROVIDERS.filter((p) => p.categories.includes('cab-services'));
    }
    return ok(
      {
        conversation_id: body.conversation_id || `conv-${Date.now()}`,
        reply:
          matched.length > 0
            ? `Here are verified RoadConnect providers matching your request (${matched.length} found). You can call or WhatsApp them directly below.`
            : 'I found verified local providers along your corridor. Check the cards below to contact them directly.',
        recommended_providers: matched,
        disclaimer: 'Indicative availability shown — confirm directly with the provider.',
      },
      config,
    );
  }

  // PARTNER
  if (path === '/partner/profile') {
    const stored = localStorage.getItem(STORAGE_PARTNER_PROFILE_KEY);
    if (method === 'get') {
      if (!stored) return fail(404, 'Partner profile not created');
      return ok(JSON.parse(stored), config);
    }
    if (method === 'post') {
      const created: ProviderDetail = {
        ...SEED_PROVIDERS[0],
        id: `partner-${Date.now()}`,
        business_name: body.business_name || 'My RoadConnect Business',
        business_description: body.business_description || '',
        contact_number: body.contact_number || '+919876543210',
        whatsapp_number: body.whatsapp_number || body.contact_number || '+919876543210',
        business_address: body.business_address || '',
        city: body.city || 'Coimbatore',
        state: body.state || 'Tamil Nadu',
        postal_code: body.postal_code || '641001',
        latitude: Number(body.latitude || 11.0168),
        longitude: Number(body.longitude || 76.9558),
        service_radius_km: Number(body.service_radius_km || 20),
        verification_status: 'pending',
        services: [],
      };
      localStorage.setItem(STORAGE_PARTNER_PROFILE_KEY, JSON.stringify(created));
      return ok(created, config);
    }
  }

  if (method === 'get' && path === '/partner/analytics') {
    return ok({ profile_views: 128, call_enquiries: 24, whatsapp_enquiries: 39 }, config);
  }

  if (method === 'patch' && path === '/partner/availability') {
    const stored = localStorage.getItem(STORAGE_PARTNER_PROFILE_KEY);
    if (stored) {
      const p = JSON.parse(stored);
      p.availability_status = body.availability_status;
      localStorage.setItem(STORAGE_PARTNER_PROFILE_KEY, JSON.stringify(p));
    }
    return ok({ ok: true }, config);
  }

  if (method === 'post' && path === '/partner/documents') {
    return ok({ ok: true }, config);
  }

  // ADMIN
  if (method === 'get' && path === '/admin/dashboard') {
    return ok(
      {
        total_users: loadUsers().length + 4,
        approved_providers: SEED_PROVIDERS.length,
        pending_verifications: 0,
        total_contact_interactions: 142,
      },
      config,
    );
  }
  if (method === 'get' && path === '/admin/verifications') return ok([], config);
  if (method === 'get' && path === '/admin/providers') return ok(SEED_PROVIDERS, config);
  if (method === 'get' && path === '/admin/reviews') return ok(loadReviews(), config);
  if (method === 'get' && path === '/admin/audit-logs') return ok([], config);

  return ok({}, config);
}
