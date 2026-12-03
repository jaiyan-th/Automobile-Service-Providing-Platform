package com.roadconnect.repository;

import com.roadconnect.model.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ProviderServiceRepository extends JpaRepository<ProviderServiceEntity, String> {
    List<ProviderServiceEntity> findByProviderIdAndActiveTrue(String providerId);
    List<ProviderServiceEntity> findByProviderIdInAndActiveTrue(List<String> providerIds);
    Optional<ProviderServiceEntity> findByIdAndProviderId(String id, String providerId);
}
