package com.roadconnect.model;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "verification_documents")
public class VerificationDocument {
    @Id
    private String id = UUID.randomUUID().toString();

    @Column(nullable = false)
    private String providerId;

    @Column(nullable = false, length = 80)
    private String documentType;

    @Column(nullable = false, length = 500)
    private String privateStorageKey;

    @Column(nullable = false, length = 20)
    private String verificationStatus = "pending";

    private String rejectionReason;
    private String reviewedBy;
    private Instant reviewedAt;

    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    public String getId() { return id; }
    public String getProviderId() { return providerId; }
    public void setProviderId(String providerId) { this.providerId = providerId; }
    public String getDocumentType() { return documentType; }
    public void setDocumentType(String documentType) { this.documentType = documentType; }
    public String getPrivateStorageKey() { return privateStorageKey; }
    public void setPrivateStorageKey(String privateStorageKey) { this.privateStorageKey = privateStorageKey; }
    public String getVerificationStatus() { return verificationStatus; }
    public void setVerificationStatus(String verificationStatus) { this.verificationStatus = verificationStatus; }
    public String getRejectionReason() { return rejectionReason; }
    public void setRejectionReason(String rejectionReason) { this.rejectionReason = rejectionReason; }
    public String getReviewedBy() { return reviewedBy; }
    public void setReviewedBy(String reviewedBy) { this.reviewedBy = reviewedBy; }
    public Instant getReviewedAt() { return reviewedAt; }
    public void setReviewedAt(Instant reviewedAt) { this.reviewedAt = reviewedAt; }
    public Instant getCreatedAt() { return createdAt; }
}
