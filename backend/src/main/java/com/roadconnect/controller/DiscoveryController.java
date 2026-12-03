package com.roadconnect.controller;

import com.roadconnect.exception.ApiException;
import com.roadconnect.model.*;
import com.roadconnect.repository.*;
import com.roadconnect.service.ProviderSearchService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/v1")
public class DiscoveryController {
    private final ServiceCategoryRepository categoryRepo;
    private final ProviderProfileRepository providerRepo;
    private final VehicleRepository vehicleRepo;
    private final ReviewRepository reviewRepo;
    private final UserRepository userRepo;
    private final ContactInteractionRepository interactionRepo;
    private final ProviderReportRepository reportRepo;
    private final ProviderSearchService searchService;

    public DiscoveryController(
            ServiceCategoryRepository categoryRepo,
            ProviderProfileRepository providerRepo,
            VehicleRepository vehicleRepo,
            ReviewRepository reviewRepo,
            UserRepository userRepo,
            ContactInteractionRepository interactionRepo,
            ProviderReportRepository reportRepo,
            ProviderSearchService searchService
    ) {
        this.categoryRepo = categoryRepo;
        this.providerRepo = providerRepo;
        this.vehicleRepo = vehicleRepo;
        this.reviewRepo = reviewRepo;
        this.userRepo = userRepo;
        this.interactionRepo = interactionRepo;
        this.reportRepo = reportRepo;
        this.searchService = searchService;
    }

    @GetMapping("/categories")
    public List<Map<String, Object>> listCategories() {
        return categoryRepo.findByActiveTrueOrderByNameAsc().stream()
                .map(c -> Map.<String, Object>of(
                        "id", c.getId(),
                        "name", c.getName(),
                        "slug", c.getSlug(),
                        "description", c.getDescription(),
                        "icon", c.getIcon(),
                        "is_active", c.isActive()
                )).toList();
    }

    @GetMapping("/providers")
    public Map<String, Object> listProviders(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String problem_type,
            @RequestParam(required = false) Double min_rating,
            @RequestParam(required = false) String availability,
            @RequestParam(defaultValue = "false") boolean on_site_only,
            @RequestParam(defaultValue = "false") boolean verified_only,
            @RequestParam(defaultValue = "rating") String sort_by,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "12") int page_size
    ) {
        return searchService.searchProviders(q, category, problem_type, null, null, 25.0,
                min_rating, availability, on_site_only, verified_only, sort_by, page, page_size);
    }

    @GetMapping("/providers/nearby")
    public Map<String, Object> nearbyProviders(
            @RequestParam double lat,
            @RequestParam double lng,
            @RequestParam(defaultValue = "15.0") double radius_km,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String problem_type,
            @RequestParam(required = false) Double min_rating,
            @RequestParam(required = false) String availability,
            @RequestParam(defaultValue = "false") boolean on_site_only,
            @RequestParam(defaultValue = "false") boolean verified_only,
            @RequestParam(defaultValue = "distance") String sort_by,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "12") int page_size
    ) {
        return searchService.searchProviders(q, category, problem_type, lat, lng, radius_km,
                min_rating, availability, on_site_only, verified_only, sort_by, page, page_size);
    }

    @GetMapping("/providers/{providerId}")
    public Map<String, Object> getProvider(@PathVariable String providerId, @AuthenticationPrincipal User user) {
        return searchService.getProviderDetail(providerId, user != null ? user.getId() : null);
    }

    @GetMapping("/providers/{providerId}/services")
    @SuppressWarnings("unchecked")
    public List<Map<String, Object>> getProviderServices(@PathVariable String providerId) {
        return (List<Map<String, Object>>) searchService.getProviderDetail(providerId, null).get("services");
    }

    @GetMapping("/providers/{providerId}/vehicles")
    public List<Map<String, Object>> getProviderVehicles(@PathVariable String providerId) {
        ProviderProfile p = providerRepo.findById(providerId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "not_found", "Provider not found"));
        return vehicleRepo.findByProviderId(providerId).stream().map(v -> toVehicleMap(v, p, null)).toList();
    }

    @GetMapping("/providers/{providerId}/reviews")
    public List<Map<String, Object>> getProviderReviews(@PathVariable String providerId) {
        return reviewRepo.findByProviderIdAndModerationStatusOrderByCreatedAtDesc(providerId, "published").stream()
                .map(r -> {
                    String cname = userRepo.findById(r.getCustomerId()).map(User::getFullName).orElse("Traveller");
                    return Map.<String, Object>of(
                            "id", r.getId(),
                            "customer_id", r.getCustomerId(),
                            "customer_name", cname,
                            "provider_id", r.getProviderId(),
                            "rating", r.getRating(),
                            "comment", r.getComment(),
                            "created_at", r.getCreatedAt(),
                            "updated_at", r.getUpdatedAt()
                    );
                }).toList();
    }

    @PostMapping("/providers/{providerId}/contact-interactions")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, String> recordInteraction(
            @PathVariable String providerId,
            @RequestParam String interaction_type,
            @AuthenticationPrincipal User user
    ) {
        if (!providerRepo.existsById(providerId)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "not_found", "Provider not found");
        }
        ContactInteraction ci = new ContactInteraction();
        ci.setCustomerId(user != null ? user.getId() : null);
        ci.setProviderId(providerId);
        ci.setInteractionType(interaction_type);
        interactionRepo.save(ci);
        return Map.of("message", "Contact interaction recorded");
    }

    @PostMapping("/providers/{providerId}/report")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, String> reportProvider(
            @PathVariable String providerId,
            @RequestParam String reason,
            @RequestParam(defaultValue = "") String description,
            @AuthenticationPrincipal User user
    ) {
        if (!providerRepo.existsById(providerId)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "not_found", "Provider not found");
        }
        ProviderReport rep = new ProviderReport();
        rep.setReportedBy(user.getId());
        rep.setProviderId(providerId);
        rep.setReason(reason);
        rep.setDescription(description);
        reportRepo.save(rep);
        return Map.of("message", "Report submitted for administrator review");
    }

    @GetMapping("/vehicles")
    public List<Map<String, Object>> listVehicles(
            @RequestParam(required = false) String vehicle_type,
            @RequestParam(required = false) String rental_type,
            @RequestParam(required = false) Integer min_seating,
            @RequestParam(required = false) Double max_daily_price,
            @RequestParam(required = false) Double lat,
            @RequestParam(required = false) Double lng,
            @RequestParam(defaultValue = "50.0") double radius_km
    ) {
        Map<String, ProviderProfile> approvedMap = new HashMap<>();
        providerRepo.findByActiveTrueAndVerificationStatus("approved")
                .forEach(p -> approvedMap.put(p.getId(), p));

        List<Map<String, Object>> out = new ArrayList<>();
        for (Vehicle v : vehicleRepo.findByAvailabilityStatus("available")) {
            ProviderProfile p = approvedMap.get(v.getProviderId());
            if (p == null) continue;
            if (vehicle_type != null && !vehicle_type.isEmpty() && !v.getVehicleType().equals(vehicle_type)) continue;
            if (rental_type != null && !rental_type.isEmpty() && !v.getRentalType().equals(rental_type) && !"both".equals(v.getRentalType())) continue;
            if (min_seating != null && v.getSeatingCapacity() < min_seating) continue;
            if (max_daily_price != null && v.getIndicativeDailyPrice() != null && v.getIndicativeDailyPrice() > max_daily_price) continue;

            Double dist = null;
            if (lat != null && lng != null) {
                dist = ProviderSearchService.haversineKm(lat, lng, p.getLatitude(), p.getLongitude());
                if (dist > radius_km) continue;
            }
            out.add(toVehicleMap(v, p, dist));
        }
        if (lat != null && lng != null) {
            out.sort(Comparator.comparingDouble(m -> (Double) m.getOrDefault("distance_km", 999999.0)));
        }
        return out;
    }

    private Map<String, Object> toVehicleMap(Vehicle v, ProviderProfile p, Double dist) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", v.getId());
        m.put("provider_id", v.getProviderId());
        m.put("provider_name", p.getBusinessName());
        m.put("provider_city", p.getCity());
        m.put("provider_contact_number", p.getContactNumber());
        m.put("provider_whatsapp_number", p.getWhatsappNumber());
        m.put("provider_verification_status", p.getVerificationStatus());
        m.put("vehicle_name", v.getVehicleName());
        m.put("vehicle_type", v.getVehicleType());
        m.put("seating_capacity", v.getSeatingCapacity());
        m.put("transmission_type", v.getTransmissionType());
        m.put("rental_type", v.getRentalType());
        m.put("indicative_hourly_price", v.getIndicativeHourlyPrice());
        m.put("indicative_daily_price", v.getIndicativeDailyPrice());
        m.put("image_url", v.getImageUrl());
        m.put("availability_status", v.getAvailabilityStatus());
        m.put("distance_km", dist);
        return m;
    }
}
