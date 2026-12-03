package com.roadconnect.model;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "saved_providers", uniqueConstraints = @UniqueConstraint(columnNames = {"customerId", "providerId"}))
public class SavedProvider {
    @Id
    private String id = UUID.randomUUID().toString();

    @Column(nullable = false)
    private String customerId;

    @Column(nullable = false)
    private String providerId;

    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    public String getId() { return id; }
    public String getCustomerId() { return customerId; }
    public void setCustomerId(String customerId) { this.customerId = customerId; }
    public String getProviderId() { return providerId; }
    public void setProviderId(String providerId) { this.providerId = providerId; }
    public Instant getCreatedAt() { return createdAt; }
}
