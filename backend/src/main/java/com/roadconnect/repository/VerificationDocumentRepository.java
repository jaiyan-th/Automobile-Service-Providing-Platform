package com.roadconnect.repository;

import com.roadconnect.model.VerificationDocument;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface VerificationDocumentRepository extends JpaRepository<VerificationDocument, String> {
    List<VerificationDocument> findByProviderId(String providerId);
}
