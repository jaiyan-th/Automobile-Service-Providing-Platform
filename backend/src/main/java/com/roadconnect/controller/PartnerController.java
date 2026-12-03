package com.roadconnect.controller;

import com.roadconnect.exception.ApiException;
import com.roadconnect.model.*;
import com.roadconnect.repository.*;
import com.roadconnect.service.ProviderSearchService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api/v1/partner")
public class PartnerController {
    private final ProviderProfileRepository providerRepo;
    private final ProviderServiceRepository serviceRepo;
    private final ServiceCategoryRepository categoryRepo;
    private final VehicleRepository vehicleRepo;
    private final OperatingHoursRepository hoursRepo;
    private final VerificationDocumentRepository docRepo;
    private final ContactInteractionRepository interactionRepo;
    private final ProviderSearchService searchService;

    public PartnerController(
            ProviderProfileRepository providerRepo,
            ProviderServiceRepository serviceRepo,
            ServiceCategoryRepository categoryRepo,
            VehicleRepository vehicleRepo,
            OperatingHoursRepository hoursRepo,
            VerificationDocumentRepository docRepo,
            ContactInteractionRepository interactionRepo,
            ProviderSearchService searchService
    ) {
        this.providerRepo = providerRepo;
        this.serviceRepo = serviceRepo;
        this.categoryRepo = categoryRepo;
        this.vehicleRepo = vehicleRepo;
        this.hoursRepo = hoursRepo;
        this.docRepo = docRepo;
        this.interactionRepo = interactionRepo;
        this.searchService = searchService;
    }

    private ProviderProfile getProfile(User user) {
        return providerRepo.findByUserId(user.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "not_found", "Provider profile not created yet"));
    }

    @PostMapping("/profile")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> createProfile(@AuthenticationPrincipal User user, @RequestBody Map<String, Object> body) {
        if (providerRepo.findByUserId(user.getId()).isPresent()) {
            throw new ApiException(HttpStatus.CONFLICT, "conflict", "Provider profile already exists");
        }
        ProviderProfile p = new ProviderProfile();
        p.setUserId(user.getId());
        p.setBusinessName(String.valueOf(body.get("business_name")).trim());
        p.setBusinessDescription(String.valueOf(body.getOrDefault("business_description", "")).trim());
        p.setContactNumber(String.valueOf(body.get("contact_number")).trim());
        p.setWhatsappNumber(body.get("whatsapp_number") != null ? String.valueOf(body.get("whatsapp_number")).trim() : null);
        p.setBusinessAddress(String.valueOf(body.get("business_address")).trim());
        p.setCity(String.valueOf(body.get("city")).trim());
        p.setState(String.valueOf(body.getOrDefault("state", "Tamil Nadu")).trim());
        p.setPostalCode(String.valueOf(body.get("postal_code")).trim());
        p.setLatitude(((Number) body.get("latitude")).doubleValue());
        p.setLongitude(((Number) body.get("longitude")).doubleValue());
        p.setServiceRadiusKm(((Number) body.getOrDefault("service_radius_km", 15)).intValue());
        p.setAvailabilityStatus("unknown");
        p.setVerificationStatus("pending");
        providerRepo.save(p);
        return searchService.getProviderDetail(p.getId(), user.getId());
    }

    @GetMapping("/profile")
    public Map<String, Object> myProfile(@AuthenticationPrincipal User user) {
        ProviderProfile p = getProfile(user);
        return searchService.getProviderDetail(p.getId(), user.getId());
    }

    @PatchMapping("/availability")
    public Map<String, Object> updateAvailability(@AuthenticationPrincipal User user, @RequestBody Map<String, String> body) {
        ProviderProfile p = getProfile(user);
        p.setAvailabilityStatus(body.getOrDefault("availability_status", "unknown"));
        p.setAvailabilityUpdatedAt(Instant.now());
        providerRepo.save(p);
        return searchService.getProviderDetail(p.getId(), user.getId());
    }

    @PostMapping("/services")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> addService(@AuthenticationPrincipal User user, @RequestBody Map<String, Object> body) {
        ProviderProfile p = getProfile(user);
        String catId = String.valueOf(body.get("category_id"));
        ServiceCategory cat = categoryRepo.findById(catId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "not_found", "Category not found"));

        ProviderServiceEntity s = new ProviderServiceEntity();
        s.setProviderId(p.getId());
        s.setCategoryId(cat.getId());
        s.setServiceName(String.valueOf(body.get("service_name")).trim());
        s.setDescription(String.valueOf(body.getOrDefault("description", "")).trim());
        s.setProblemType(body.get("problem_type") != null ? String.valueOf(body.get("problem_type")) : null);
        s.setSupportsOnSiteService(Boolean.TRUE.equals(body.get("supports_on_site_service")));
        if (body.get("indicative_price") instanceof Number n) s.setIndicativePrice(n.doubleValue());
        serviceRepo.save(s);

        return Map.of(
                "id", s.getId(),
                "provider_id", s.getProviderId(),
                "category_id", s.getCategoryId(),
                "service_name", s.getServiceName(),
                "supports_on_site_service", s.isSupportsOnSiteService()
        );
    }

    @DeleteMapping("/services/{serviceId}")
    public Map<String, String> deleteService(@AuthenticationPrincipal User user, @PathVariable String serviceId) {
        ProviderProfile p = getProfile(user);
        ProviderServiceEntity s = serviceRepo.findByIdAndProviderId(serviceId, p.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "not_found", "Service not found"));
        serviceRepo.delete(s);
        return Map.of("message", "Service removed");
    }

    @PostMapping("/vehicles")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> addVehicle(@AuthenticationPrincipal User user, @RequestBody Map<String, Object> body) {
        ProviderProfile p = getProfile(user);
        Vehicle v = new Vehicle();
        v.setProviderId(p.getId());
        v.setVehicleName(String.valueOf(body.get("vehicle_name")).trim());
        v.setVehicleType(String.valueOf(body.get("vehicle_type")));
        v.setSeatingCapacity(((Number) body.get("seating_capacity")).intValue());
        v.setTransmissionType(String.valueOf(body.getOrDefault("transmission_type", "manual")));
        v.setRentalType(String.valueOf(body.getOrDefault("rental_type", "both")));
        if (body.get("indicative_hourly_price") instanceof Number h) v.setIndicativeHourlyPrice(h.doubleValue());
        if (body.get("indicative_daily_price") instanceof Number d) v.setIndicativeDailyPrice(d.doubleValue());
        vehicleRepo.save(v);
        return Map.of("id", v.getId(), "vehicle_name", v.getVehicleName());
    }

    @DeleteMapping("/vehicles/{vehicleId}")
    public Map<String, String> deleteVehicle(@AuthenticationPrincipal User user, @PathVariable String vehicleId) {
        ProviderProfile p = getProfile(user);
        Vehicle v = vehicleRepo.findByIdAndProviderId(vehicleId, p.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "not_found", "Vehicle not found"));
        vehicleRepo.delete(v);
        return Map.of("message", "Vehicle removed");
    }

    @PutMapping("/operating-hours")
    @Transactional
    public List<Map<String, Object>> upsertHours(@AuthenticationPrincipal User user, @RequestBody List<Map<String, Object>> items) {
        ProviderProfile p = getProfile(user);
        hoursRepo.deleteByProviderId(p.getId());
        for (Map<String, Object> item : items) {
            OperatingHours h = new OperatingHours();
            h.setProviderId(p.getId());
            h.setDayOfWeek(((Number) item.get("day_of_week")).intValue());
            h.setOpeningTime((String) item.get("opening_time"));
            h.setClosingTime((String) item.get("closing_time"));
            h.setClosed(Boolean.TRUE.equals(item.get("is_closed")));
            hoursRepo.save(h);
        }
        return items;
    }

    @PostMapping("/documents")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> uploadDocument(
            @AuthenticationPrincipal User user,
            @RequestParam String document_type,
            @RequestParam MultipartFile file
    ) throws IOException {
        ProviderProfile p = getProfile(user);
        Path dir = Path.of("local_storage/verification_docs", p.getId());
        Files.createDirectories(dir);
        String key = p.getId() + "/" + UUID.randomUUID() + "_" + (file.getOriginalFilename() != null ? file.getOriginalFilename() : "doc");
        Files.write(Path.of("local_storage/verification_docs", key), file.getBytes());

        VerificationDocument doc = new VerificationDocument();
        doc.setProviderId(p.getId());
        doc.setDocumentType(document_type);
        doc.setPrivateStorageKey(key);
        docRepo.save(doc);

        return Map.of("id", doc.getId(), "document_type", doc.getDocumentType(), "verification_status", doc.getVerificationStatus());
    }

    @GetMapping("/analytics")
    public Map<String, Object> analytics(@AuthenticationPrincipal User user) {
        ProviderProfile p = getProfile(user);
        List<ContactInteraction> all = interactionRepo.findByProviderId(p.getId());
        long views = all.stream().filter(i -> "profile_view".equals(i.getInteractionType())).count();
        long calls = all.stream().filter(i -> "call".equals(i.getInteractionType())).count();
        long wa = all.stream().filter(i -> "whatsapp".equals(i.getInteractionType())).count();
        return Map.of(
                "provider_id", p.getId(),
                "verification_status", p.getVerificationStatus(),
                "availability_status", p.getAvailabilityStatus(),
                "profile_views", views,
                "call_enquiries", calls,
                "whatsapp_enquiries", wa,
                "note", "Call and WhatsApp counts represent customer enquiry clicks, not confirmed bookings."
        );
    }
}
