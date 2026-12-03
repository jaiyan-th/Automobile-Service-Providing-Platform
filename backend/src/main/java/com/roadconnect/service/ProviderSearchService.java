package com.roadconnect.service;

import com.roadconnect.exception.ApiException;
import com.roadconnect.model.*;
import com.roadconnect.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.*;

@Service
public class ProviderSearchService {
    private final ProviderProfileRepository providerRepo;
    private final ProviderServiceRepository serviceRepo;
    private final ServiceCategoryRepository categoryRepo;
    private final ReviewRepository reviewRepo;
    private final OperatingHoursRepository hoursRepo;
    private final SavedProviderRepository savedRepo;

    public ProviderSearchService(
            ProviderProfileRepository providerRepo,
            ProviderServiceRepository serviceRepo,
            ServiceCategoryRepository categoryRepo,
            ReviewRepository reviewRepo,
            OperatingHoursRepository hoursRepo,
            SavedProviderRepository savedRepo
    ) {
        this.providerRepo = providerRepo;
        this.serviceRepo = serviceRepo;
        this.categoryRepo = categoryRepo;
        this.reviewRepo = reviewRepo;
        this.hoursRepo = hoursRepo;
        this.savedRepo = savedRepo;
    }

    public static double haversineKm(double lat1, double lon1, double lat2, double lon2) {
        double r = 6371.0;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        return Math.round(2 * r * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 100.0) / 100.0;
    }

    public static boolean isAvailabilityStale(Instant updatedAt) {
        return updatedAt == null || Duration.between(updatedAt, Instant.now()).toHours() > 24;
    }

    public static String effectiveAvailability(ProviderProfile p) {
        return isAvailabilityStale(p.getAvailabilityUpdatedAt()) ? "unknown" : p.getAvailabilityStatus();
    }

    public Map<String, Object> searchProviders(
            String q,
            String categorySlug,
            String problemType,
            Double lat,
            Double lng,
            double radiusKm,
            Double minRating,
            String availability,
            boolean onSiteOnly,
            boolean verifiedOnly,
            String sortBy,
            int page,
            int pageSize
    ) {
        List<ProviderProfile> approved = providerRepo.findByActiveTrueAndVerificationStatus("approved");
        Map<String, ServiceCategory> catMap = new HashMap<>();
        categoryRepo.findAll().forEach(c -> catMap.put(c.getId(), c));

        List<String> providerIds = approved.stream().map(ProviderProfile::getId).toList();
        Map<String, List<ProviderServiceEntity>> servicesByProvider = new HashMap<>();
        if (!providerIds.isEmpty()) {
            serviceRepo.findByProviderIdInAndActiveTrue(providerIds)
                    .forEach(s -> servicesByProvider.computeIfAbsent(s.getProviderId(), k -> new ArrayList<>()).add(s));
        }

        Map<String, List<Review>> reviewsByProvider = new HashMap<>();
        if (!providerIds.isEmpty()) {
            reviewRepo.findByProviderIdInAndModerationStatus(providerIds, "published")
                    .forEach(r -> reviewsByProvider.computeIfAbsent(r.getProviderId(), k -> new ArrayList<>()).add(r));
        }

        List<Map<String, Object>> cards = new ArrayList<>();
        String qLower = q != null ? q.trim().toLowerCase() : null;

        for (ProviderProfile p : approved) {
            Double dist = null;
            if (lat != null && lng != null) {
                dist = haversineKm(lat, lng, p.getLatitude(), p.getLongitude());
                if (dist > radiusKm) continue;
            }

            List<ProviderServiceEntity> svcs = servicesByProvider.getOrDefault(p.getId(), List.of());
            List<Review> revs = reviewsByProvider.getOrDefault(p.getId(), List.of());
            double avgRating = revs.isEmpty() ? 0.0
                    : Math.round(revs.stream().mapToInt(Review::getRating).average().orElse(0.0) * 100.0) / 100.0;
            String effAvail = effectiveAvailability(p);
            boolean stale = isAvailabilityStale(p.getAvailabilityUpdatedAt());
            boolean supportsOnSite = svcs.stream().anyMatch(ProviderServiceEntity::isSupportsOnSiteService);

            List<String> catSlugs = svcs.stream()
                    .map(s -> catMap.get(s.getCategoryId()))
                    .filter(Objects::nonNull)
                    .map(ServiceCategory::getSlug)
                    .distinct()
                    .toList();
            List<String> catNames = svcs.stream()
                    .map(s -> catMap.get(s.getCategoryId()))
                    .filter(Objects::nonNull)
                    .map(ServiceCategory::getName)
                    .distinct()
                    .toList();

            if (qLower != null && !qLower.isEmpty()) {
                String haystack = (p.getBusinessName() + " " + p.getBusinessDescription() + " "
                        + p.getCity() + " " + p.getBusinessAddress() + " "
                        + String.join(" ", svcs.stream().map(ProviderServiceEntity::getServiceName).toList())).toLowerCase();
                if (!haystack.contains(qLower)) continue;
            }

            if (categorySlug != null && !categorySlug.isEmpty() && !catSlugs.contains(categorySlug)) continue;

            if (problemType != null && !problemType.isEmpty()) {
                boolean matchProb = svcs.stream().anyMatch(s ->
                        (s.getProblemType() != null && s.getProblemType().equalsIgnoreCase(problemType))
                                || s.getServiceName().toLowerCase().contains(problemType.toLowerCase()));
                if (!matchProb) continue;
            }

            if (onSiteOnly && !supportsOnSite) continue;
            if (availability != null && !availability.isEmpty() && !effAvail.equals(availability)) continue;
            if (minRating != null && avgRating < minRating) continue;
            if (verifiedOnly && !"approved".equals(p.getVerificationStatus())) continue;

            cards.add(toCardMap(p, svcs, catMap, catNames, dist, avgRating, revs.size(), effAvail, stale, supportsOnSite));
        }

        cards.sort((a, b) -> {
            if ("rating".equals(sortBy)) {
                return Double.compare((Double) b.get("average_rating"), (Double) a.get("average_rating"));
            } else if ("availability".equals(sortBy)) {
                List<String> order = List.of("available", "busy", "unknown", "unavailable");
                return Integer.compare(order.indexOf(a.get("availability_status")), order.indexOf(b.get("availability_status")));
            }
            Double da = (Double) a.get("distance_km");
            Double db = (Double) b.get("distance_km");
            return Double.compare(da != null ? da : 999999.0, db != null ? db : 999999.0);
        });

        int total = cards.size();
        int totalPages = Math.max(1, (int) Math.ceil((double) total / pageSize));
        int start = Math.min((page - 1) * pageSize, total);
        int end = Math.min(start + pageSize, total);

        return Map.of(
                "items", cards.subList(start, end),
                "total", total,
                "page", page,
                "page_size", pageSize,
                "total_pages", totalPages
        );
    }

    public Map<String, Object> getProviderDetail(String providerId, String currentUserId) {
        ProviderProfile p = providerRepo.findById(providerId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "not_found", "Service provider not found"));

        Map<String, ServiceCategory> catMap = new HashMap<>();
        categoryRepo.findAll().forEach(c -> catMap.put(c.getId(), c));
        List<ProviderServiceEntity> svcs = serviceRepo.findByProviderIdAndActiveTrue(p.getId());
        List<Review> revs = reviewRepo.findByProviderIdAndModerationStatusOrderByCreatedAtDesc(p.getId(), "published");
        double avgRating = revs.isEmpty() ? 0.0
                : Math.round(revs.stream().mapToInt(Review::getRating).average().orElse(0.0) * 100.0) / 100.0;
        List<String> catNames = svcs.stream()
                .map(s -> catMap.get(s.getCategoryId()))
                .filter(Objects::nonNull)
                .map(ServiceCategory::getName)
                .distinct()
                .toList();

        Map<String, Object> detail = new LinkedHashMap<>(toCardMap(
                p, svcs, catMap, catNames, null, avgRating, revs.size(),
                effectiveAvailability(p), isAvailabilityStale(p.getAvailabilityUpdatedAt()),
                svcs.stream().anyMatch(ProviderServiceEntity::isSupportsOnSiteService)
        ));

        List<Map<String, Object>> hours = hoursRepo.findByProviderIdOrderByDayOfWeekAsc(p.getId()).stream()
                .map(h -> Map.<String, Object>of(
                        "day_of_week", h.getDayOfWeek(),
                        "opening_time", h.getOpeningTime() != null ? h.getOpeningTime() : "",
                        "closing_time", h.getClosingTime() != null ? h.getClosingTime() : "",
                        "is_closed", h.isClosed()
                )).toList();

        Map<Integer, Long> dist = new LinkedHashMap<>();
        for (int i = 1; i <= 5; i++) {
            int star = i;
            dist.put(star, revs.stream().filter(r -> r.getRating() == star).count());
        }

        boolean isSaved = currentUserId != null && savedRepo.existsByCustomerIdAndProviderId(currentUserId, p.getId());
        detail.put("operating_hours", hours);
        detail.put("rating_distribution", dist);
        detail.put("is_saved", isSaved);
        return detail;
    }

    private Map<String, Object> toCardMap(
            ProviderProfile p,
            List<ProviderServiceEntity> svcs,
            Map<String, ServiceCategory> catMap,
            List<String> catNames,
            Double distanceKm,
            double avgRating,
            int reviewCount,
            String effAvail,
            boolean stale,
            boolean supportsOnSite
    ) {
        List<Map<String, Object>> svcList = svcs.stream().map(s -> {
            ServiceCategory c = catMap.get(s.getCategoryId());
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", s.getId());
            m.put("provider_id", s.getProviderId());
            m.put("category_id", s.getCategoryId());
            m.put("category_slug", c != null ? c.getSlug() : null);
            m.put("category_name", c != null ? c.getName() : null);
            m.put("service_name", s.getServiceName());
            m.put("description", s.getDescription());
            m.put("problem_type", s.getProblemType());
            m.put("supports_on_site_service", s.isSupportsOnSiteService());
            m.put("indicative_price", s.getIndicativePrice());
            m.put("is_active", s.isActive());
            return m;
        }).toList();

        Map<String, Object> card = new LinkedHashMap<>();
        card.put("id", p.getId());
        card.put("business_name", p.getBusinessName());
        card.put("business_description", p.getBusinessDescription());
        card.put("contact_number", p.getContactNumber());
        card.put("whatsapp_number", p.getWhatsappNumber());
        card.put("business_address", p.getBusinessAddress());
        card.put("city", p.getCity());
        card.put("state", p.getState());
        card.put("postal_code", p.getPostalCode());
        card.put("latitude", p.getLatitude());
        card.put("longitude", p.getLongitude());
        card.put("service_radius_km", p.getServiceRadiusKm());
        card.put("availability_status", effAvail);
        card.put("availability_updated_at", p.getAvailabilityUpdatedAt());
        card.put("is_availability_stale", stale);
        card.put("verification_status", p.getVerificationStatus());
        card.put("image_url", p.getImageUrl());
        card.put("distance_km", distanceKm);
        card.put("average_rating", avgRating);
        card.put("review_count", reviewCount);
        card.put("supports_on_site_service", supportsOnSite);
        card.put("categories", catNames);
        card.put("services", svcList);
        return card;
    }
}
