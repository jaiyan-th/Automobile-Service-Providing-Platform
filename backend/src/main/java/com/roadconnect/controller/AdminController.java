package com.roadconnect.controller;

import com.roadconnect.exception.ApiException;
import com.roadconnect.model.*;
import com.roadconnect.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminController {
    private final UserRepository userRepo;
    private final ProviderProfileRepository providerRepo;
    private final VerificationDocumentRepository docRepo;
    private final ReviewRepository reviewRepo;
    private final ProviderReportRepository reportRepo;
    private final ContactInteractionRepository interactionRepo;
    private final AuditLogRepository auditRepo;

    public AdminController(
            UserRepository userRepo,
            ProviderProfileRepository providerRepo,
            VerificationDocumentRepository docRepo,
            ReviewRepository reviewRepo,
            ProviderReportRepository reportRepo,
            ContactInteractionRepository interactionRepo,
            AuditLogRepository auditRepo
    ) {
        this.userRepo = userRepo;
        this.providerRepo = providerRepo;
        this.docRepo = docRepo;
        this.reviewRepo = reviewRepo;
        this.reportRepo = reportRepo;
        this.interactionRepo = interactionRepo;
        this.auditRepo = auditRepo;
    }

    @GetMapping("/dashboard")
    public Map<String, Object> dashboard() {
        return Map.of(
                "total_users", userRepo.count(),
                "total_providers", providerRepo.count(),
                "pending_verifications", providerRepo.countByVerificationStatus("pending"),
                "approved_providers", providerRepo.countByVerificationStatus("approved"),
                "open_reports", reportRepo.countByStatusIn(List.of("open", "under_review")),
                "total_reviews", reviewRepo.count(),
                "total_contact_interactions", interactionRepo.count()
        );
    }

    @GetMapping("/verifications")
    public List<Map<String, Object>> pendingVerifications() {
        return providerRepo.findByVerificationStatusOrderByCreatedAtAsc("pending").stream()
                .map(p -> Map.<String, Object>of(
                        "id", p.getId(),
                        "business_name", p.getBusinessName(),
                        "city", p.getCity(),
                        "contact_number", p.getContactNumber(),
                        "business_address", p.getBusinessAddress(),
                        "created_at", p.getCreatedAt(),
                        "documents", docRepo.findByProviderId(p.getId()).stream().map(d -> Map.of(
                                "id", d.getId(),
                                "document_type", d.getDocumentType(),
                                "verification_status", d.getVerificationStatus()
                        )).toList()
                )).toList();
    }

    @GetMapping("/providers")
    public List<Map<String, Object>> allProviders() {
        return providerRepo.findAllByOrderByCreatedAtDesc().stream()
                .map(p -> Map.<String, Object>of(
                        "id", p.getId(),
                        "business_name", p.getBusinessName(),
                        "city", p.getCity(),
                        "verification_status", p.getVerificationStatus(),
                        "availability_status", p.getAvailabilityStatus(),
                        "is_active", p.isActive()
                )).toList();
    }

    @PostMapping("/providers/{providerId}/approve")
    public Map<String, String> approve(@PathVariable String providerId, @AuthenticationPrincipal User admin) {
        return setVerification(providerId, admin, "approved", "provider.approved", null);
    }

    @PostMapping("/providers/{providerId}/reject")
    public Map<String, String> reject(@PathVariable String providerId, @RequestBody(required = false) Map<String, String> body, @AuthenticationPrincipal User admin) {
        return setVerification(providerId, admin, "rejected", "provider.rejected", body != null ? body.get("reason") : null);
    }

    @PostMapping("/providers/{providerId}/suspend")
    public Map<String, String> suspend(@PathVariable String providerId, @RequestBody(required = false) Map<String, String> body, @AuthenticationPrincipal User admin) {
        return setVerification(providerId, admin, "suspended", "provider.suspended", body != null ? body.get("reason") : null);
    }

    private Map<String, String> setVerification(String providerId, User admin, String status, String action, String reason) {
        ProviderProfile p = providerRepo.findById(providerId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "not_found", "Provider not found"));
        p.setVerificationStatus(status);
        p.setActive(!"suspended".equals(status));
        providerRepo.save(p);

        docRepo.findByProviderId(p.getId()).forEach(d -> {
            d.setVerificationStatus(status);
            d.setRejectionReason(reason);
            d.setReviewedBy(admin.getId());
            d.setReviewedAt(Instant.now());
            docRepo.save(d);
        });

        AuditLog log = new AuditLog();
        log.setActorId(admin.getId());
        log.setAction(action);
        log.setResourceType("provider");
        log.setResourceId(p.getId());
        auditRepo.save(log);

        return Map.of("message", "Provider status updated to " + status);
    }

    @GetMapping("/reviews")
    public List<Map<String, Object>> reviews() {
        return reviewRepo.findAllByOrderByCreatedAtDesc().stream()
                .map(r -> {
                    String cname = userRepo.findById(r.getCustomerId()).map(User::getFullName).orElse("Customer");
                    String pname = providerRepo.findById(r.getProviderId()).map(ProviderProfile::getBusinessName).orElse("Provider");
                    return Map.<String, Object>of(
                            "id", r.getId(),
                            "customer_name", cname,
                            "provider_name", pname,
                            "rating", r.getRating(),
                            "comment", r.getComment(),
                            "moderation_status", r.getModerationStatus()
                    );
                }).toList();
    }

    @PatchMapping("/reviews/{reviewId}/moderation")
    public Map<String, String> moderateReview(@PathVariable String reviewId, @RequestBody Map<String, String> body, @AuthenticationPrincipal User admin) {
        Review r = reviewRepo.findById(reviewId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "not_found", "Review not found"));
        r.setModerationStatus(body.getOrDefault("moderation_status", "published"));
        reviewRepo.save(r);

        AuditLog log = new AuditLog();
        log.setActorId(admin.getId());
        log.setAction("review.moderated");
        log.setResourceType("review");
        log.setResourceId(r.getId());
        auditRepo.save(log);

        return Map.of("message", "Review moderation status updated");
    }

    @GetMapping("/audit-logs")
    public List<Map<String, Object>> auditLogs() {
        return auditRepo.findTop50ByOrderByCreatedAtDesc().stream()
                .map(l -> Map.<String, Object>of(
                        "id", l.getId(),
                        "actor_id", l.getActorId() != null ? l.getActorId() : "",
                        "action", l.getAction(),
                        "resource_type", l.getResourceType(),
                        "resource_id", l.getResourceId(),
                        "created_at", l.getCreatedAt()
                )).toList();
    }
}
