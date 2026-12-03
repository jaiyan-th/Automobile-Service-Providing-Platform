package com.roadconnect.controller;

import com.roadconnect.exception.ApiException;
import com.roadconnect.model.*;
import com.roadconnect.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class ReviewAndSaveController {
    private final ReviewRepository reviewRepo;
    private final ProviderProfileRepository providerRepo;
    private final SavedProviderRepository savedRepo;

    public ReviewAndSaveController(
            ReviewRepository reviewRepo,
            ProviderProfileRepository providerRepo,
            SavedProviderRepository savedRepo
    ) {
        this.reviewRepo = reviewRepo;
        this.providerRepo = providerRepo;
        this.savedRepo = savedRepo;
    }

    @PostMapping("/providers/{providerId}/reviews")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> createReview(
            @PathVariable String providerId,
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal User user
    ) {
        ProviderProfile p = providerRepo.findById(providerId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "not_found", "Provider not found"));
        if (p.getUserId().equals(user.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "forbidden", "You cannot review your own business");
        }
        if (reviewRepo.findByCustomerIdAndProviderId(user.getId(), providerId).isPresent()) {
            throw new ApiException(HttpStatus.CONFLICT, "conflict", "You have already reviewed this provider");
        }
        int rating = ((Number) body.get("rating")).intValue();
        if (rating < 1 || rating > 5) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "bad_request", "Rating must be between 1 and 5");
        }
        Review r = new Review();
        r.setCustomerId(user.getId());
        r.setProviderId(providerId);
        r.setRating(rating);
        r.setComment(String.valueOf(body.getOrDefault("comment", "")).trim());
        reviewRepo.save(r);
        return Map.of("id", r.getId(), "rating", r.getRating(), "comment", r.getComment(), "created_at", r.getCreatedAt());
    }

    @PatchMapping("/reviews/{reviewId}")
    public Map<String, Object> updateReview(
            @PathVariable String reviewId,
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal User user
    ) {
        Review r = reviewRepo.findById(reviewId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "not_found", "Review not found"));
        if (!r.getCustomerId().equals(user.getId()) && !"admin".equals(user.getRole())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "forbidden", "Cannot edit another user's review");
        }
        if (body.get("rating") instanceof Number n) r.setRating(n.intValue());
        if (body.get("comment") != null) r.setComment(String.valueOf(body.get("comment")).trim());
        reviewRepo.save(r);
        return Map.of("id", r.getId(), "rating", r.getRating(), "comment", r.getComment());
    }

    @DeleteMapping("/reviews/{reviewId}")
    public Map<String, String> deleteReview(@PathVariable String reviewId, @AuthenticationPrincipal User user) {
        Review r = reviewRepo.findById(reviewId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "not_found", "Review not found"));
        if (!r.getCustomerId().equals(user.getId()) && !"admin".equals(user.getRole())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "forbidden", "Cannot delete another user's review");
        }
        reviewRepo.delete(r);
        return Map.of("message", "Review deleted");
    }

    @PostMapping("/saved-providers/{providerId}")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, String> saveProvider(@PathVariable String providerId, @AuthenticationPrincipal User user) {
        if (!providerRepo.existsById(providerId)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "not_found", "Provider not found");
        }
        if (!savedRepo.existsByCustomerIdAndProviderId(user.getId(), providerId)) {
            SavedProvider sp = new SavedProvider();
            sp.setCustomerId(user.getId());
            sp.setProviderId(providerId);
            savedRepo.save(sp);
        }
        return Map.of("message", "Provider saved");
    }

    @DeleteMapping("/saved-providers/{providerId}")
    @Transactional
    public Map<String, String> removeSaved(@PathVariable String providerId, @AuthenticationPrincipal User user) {
        savedRepo.deleteByCustomerIdAndProviderId(user.getId(), providerId);
        return Map.of("message", "Provider removed from saved list");
    }
}
