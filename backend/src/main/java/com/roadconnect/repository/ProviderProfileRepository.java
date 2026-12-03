package com.roadconnect.repository;

import com.roadconnect.model.ProviderProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ProviderProfileRepository extends JpaRepository<ProviderProfile, String> {
    Optional<ProviderProfile> findByUserId(String userId);
    List<ProviderProfile> findByActiveTrueAndVerificationStatus(String verificationStatus);
    List<ProviderProfile> findByVerificationStatusOrderByCreatedAtAsc(String verificationStatus);
    List<ProviderProfile> findAllByOrderByCreatedAtDesc();
    long countByVerificationStatus(String verificationStatus);
}
