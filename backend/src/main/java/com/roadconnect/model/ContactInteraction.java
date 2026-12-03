package com.roadconnect.model;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "contact_interactions")
public class ContactInteraction {
    @Id
    private String id = UUID.randomUUID().toString();

    private String customerId;

    @Column(nullable = false)
    private String providerId;

    @Column(nullable = false, length = 20)
    private String interactionType; // call | whatsapp | profile_view

    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    public String getId() { return id; }
    public String getCustomerId() { return customerId; }
    public void setCustomerId(String customerId) { this.customerId = customerId; }
    public String getProviderId() { return providerId; }
    public void setProviderId(String providerId) { this.providerId = providerId; }
    public String getInteractionType() { return interactionType; }
    public void setInteractionType(String interactionType) { this.interactionType = interactionType; }
    public Instant getCreatedAt() { return createdAt; }
}
