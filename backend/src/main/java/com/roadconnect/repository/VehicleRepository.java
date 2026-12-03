package com.roadconnect.repository;

import com.roadconnect.model.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface VehicleRepository extends JpaRepository<Vehicle, String> {
    List<Vehicle> findByProviderId(String providerId);
    List<Vehicle> findByAvailabilityStatus(String availabilityStatus);
    Optional<Vehicle> findByIdAndProviderId(String id, String providerId);
}
