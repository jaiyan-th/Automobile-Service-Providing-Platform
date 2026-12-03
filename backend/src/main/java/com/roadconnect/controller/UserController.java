package com.roadconnect.controller;

import com.roadconnect.exception.ApiException;
import com.roadconnect.model.ProviderProfile;
import com.roadconnect.model.User;
import com.roadconnect.repository.ProviderProfileRepository;
import com.roadconnect.repository.ReviewRepository;
import com.roadconnect.repository.SavedProviderRepository;
import com.roadconnect.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/users")
public class UserController {
    private final UserRepository userRepo;
    private final SavedProviderRepository savedRepo;
    private final ProviderProfileRepository providerRepo;
    private final ReviewRepository reviewRepo;
    private final PasswordEncoder passwordEncoder;

    public UserController(
            UserRepository userRepo,
            SavedProviderRepository savedRepo,
            ProviderProfileRepository providerRepo,
            ReviewRepository reviewRepo,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepo = userRepo;
        this.savedRepo = savedRepo;
        this.providerRepo = providerRepo;
        this.reviewRepo = reviewRepo;
        this.passwordEncoder = passwordEncoder;
    }

    @GetMapping("/me")
    public Map<String, Object> me(@AuthenticationPrincipal User user) {
        return Map.of(
                "id", user.getId(),
                "full_name", user.getFullName(),
                "email", user.getEmail(),
                "phone_number", user.getPhoneNumber(),
                "role", user.getRole(),
                "is_active", user.isActive(),
                "is_email_verified", user.isEmailVerified(),
                "preferred_language", user.getPreferredLanguage(),
                "created_at", user.getCreatedAt()
        );
    }

    @PatchMapping("/me")
    public Map<String, Object> updateMe(@AuthenticationPrincipal User user, @RequestBody Map<String, String> body) {
        if (body.containsKey("full_name") && body.get("full_name") != null) {
            user.setFullName(body.get("full_name").trim());
        }
        if (body.containsKey("phone_number") && body.get("phone_number") != null) {
            user.setPhoneNumber(body.get("phone_number").trim());
        }
        if (body.containsKey("preferred_language") && body.get("preferred_language") != null) {
            user.setPreferredLanguage(body.get("preferred_language").trim());
        }
        userRepo.save(user);
        return me(user);
    }

    @PostMapping("/me/change-password")
    public Map<String, String> changePassword(@AuthenticationPrincipal User user, @RequestBody Map<String, String> body) {
        if (!passwordEncoder.matches(body.get("current_password"), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "invalid_password", "Current password is incorrect");
        }
        user.setPasswordHash(passwordEncoder.encode(body.get("new_password")));
        userRepo.save(user);
        return Map.of("message", "Password changed successfully");
    }

    @DeleteMapping("/me")
    public Map<String, String> deleteMe(@AuthenticationPrincipal User user) {
        userRepo.delete(user);
        return Map.of("message", "Account deleted successfully");
    }

    @GetMapping("/me/saved-providers")
    public List<Map<String, Object>> mySavedProviders(@AuthenticationPrincipal User user) {
        return savedRepo.findByCustomerIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(sp -> {
                    ProviderProfile p = providerRepo.findById(sp.getProviderId()).orElse(null);
                    if (p == null) return null;
                    return Map.<String, Object>of(
                            "saved_id", sp.getId(),
                            "provider_id", p.getId(),
                            "business_name", p.getBusinessName(),
                            "city", p.getCity(),
                            "state", p.getState(),
                            "availability_status", p.getAvailabilityStatus(),
                            "verification_status", p.getVerificationStatus(),
                            "contact_number", p.getContactNumber(),
                            "saved_at", sp.getCreatedAt()
                    );
                })
                .filter(java.util.Objects::nonNull)
                .toList();
    }

    @GetMapping("/me/reviews")
    public List<Map<String, Object>> myReviews(@AuthenticationPrincipal User user) {
        return reviewRepo.findByCustomerIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(r -> {
                    String pname = providerRepo.findById(r.getProviderId()).map(ProviderProfile::getBusinessName).orElse("Provider");
                    return Map.<String, Object>of(
                            "id", r.getId(),
                            "provider_id", r.getProviderId(),
                            "provider_name", pname,
                            "rating", r.getRating(),
                            "comment", r.getComment(),
                            "moderation_status", r.getModerationStatus(),
                            "created_at", r.getCreatedAt(),
                            "updated_at", r.getUpdatedAt()
                    );
                }).toList();
    }
}
