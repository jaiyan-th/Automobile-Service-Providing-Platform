package com.roadconnect.repository;

import com.roadconnect.model.OperatingHours;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OperatingHoursRepository extends JpaRepository<OperatingHours, String> {
    List<OperatingHours> findByProviderIdOrderByDayOfWeekAsc(String providerId);
    void deleteByProviderId(String providerId);
}
