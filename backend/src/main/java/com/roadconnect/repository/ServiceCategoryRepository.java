package com.roadconnect.repository;

import com.roadconnect.model.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ServiceCategoryRepository extends JpaRepository<ServiceCategory, String> {
    Optional<ServiceCategory> findBySlug(String slug);
    List<ServiceCategory> findByActiveTrueOrderByNameAsc();
}
