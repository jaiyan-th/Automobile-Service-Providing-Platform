package com.roadconnect.repository;

import com.roadconnect.model.ProviderReport;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProviderReportRepository extends JpaRepository<ProviderReport, String> {
    List<ProviderReport> findAllByOrderByCreatedAtDesc();
    long countByStatusIn(List<String> statuses);
}
