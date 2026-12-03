package com.roadconnect.repository;

import com.roadconnect.model.SavedProvider;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface SavedProviderRepository extends JpaRepository<SavedProvider, String> {
    List<SavedProvider> findByCustomerIdOrderByCreatedAtDesc(String customerId);
    Optional<SavedProvider> findByCustomerIdAndProviderId(String customerId, String providerId);
    boolean existsByCustomerIdAndProviderId(String customerId, String providerId);
    void deleteByCustomerIdAndProviderId(String customerId, String providerId);
}
