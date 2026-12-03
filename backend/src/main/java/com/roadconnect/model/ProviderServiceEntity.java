package com.roadconnect.model;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "provider_services")
public class ProviderServiceEntity {
    @Id
    private String id = UUID.randomUUID().toString();

    @Column(nullable = false)
    private String providerId;

    @Column(nullable = false)
    private String categoryId;

    @Column(nullable = false, length = 140)
    private String serviceName;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description = "";

    @Column(length = 80)
    private String problemType;

    @Column(nullable = false)
    private boolean supportsOnSiteService = false;

    private Double indicativePrice;

    @Column(nullable = false)
    private boolean active = true;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getProviderId() { return providerId; }
    public void setProviderId(String providerId) { this.providerId = providerId; }
    public String getCategoryId() { return categoryId; }
    public void setCategoryId(String categoryId) { this.categoryId = categoryId; }
    public String getServiceName() { return serviceName; }
    public void setServiceName(String serviceName) { this.serviceName = serviceName; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getProblemType() { return problemType; }
    public void setProblemType(String problemType) { this.problemType = problemType; }
    public boolean isSupportsOnSiteService() { return supportsOnSiteService; }
    public void setSupportsOnSiteService(boolean supportsOnSiteService) { this.supportsOnSiteService = supportsOnSiteService; }
    public Double getIndicativePrice() { return indicativePrice; }
    public void setIndicativePrice(Double indicativePrice) { this.indicativePrice = indicativePrice; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
