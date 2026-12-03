package com.roadconnect.repository;

import com.roadconnect.model.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ReviewRepository extends JpaRepository<Review, String> {
    List<Review> findByProviderIdAndModerationStatusOrderByCreatedAtDesc(String providerId, String moderationStatus);
    List<Review> findByProviderIdInAndModerationStatus(List<String> providerIds, String moderationStatus);
    List<Review> findByCustomerIdOrderByCreatedAtDesc(String customerId);
    Optional<Review> findByCustomerIdAndProviderId(String customerId, String providerId);
    List<Review> findAllByOrderByCreatedAtDesc();
}
