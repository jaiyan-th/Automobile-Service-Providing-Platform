package com.roadconnect.repository;

import com.roadconnect.model.RefreshSession;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface RefreshSessionRepository extends JpaRepository<RefreshSession, String> {
    Optional<RefreshSession> findByTokenHash(String tokenHash);
    List<RefreshSession> findByFamilyId(String familyId);
    List<RefreshSession> findByUserId(String userId);
}
