package com.roadconnect.repository;

import com.roadconnect.model.ContactInteraction;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ContactInteractionRepository extends JpaRepository<ContactInteraction, String> {
    List<ContactInteraction> findByProviderId(String providerId);
}
