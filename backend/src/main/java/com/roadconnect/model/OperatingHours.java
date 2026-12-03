package com.roadconnect.model;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "operating_hours", uniqueConstraints = @UniqueConstraint(columnNames = {"providerId", "dayOfWeek"}))
public class OperatingHours {
    @Id
    private String id = UUID.randomUUID().toString();

    @Column(nullable = false)
    private String providerId;

    @Column(nullable = false)
    private int dayOfWeek;

    @Column(length = 10)
    private String openingTime;

    @Column(length = 10)
    private String closingTime;

    @Column(nullable = false)
    private boolean closed = false;

    public String getId() { return id; }
    public String getProviderId() { return providerId; }
    public void setProviderId(String providerId) { this.providerId = providerId; }
    public int getDayOfWeek() { return dayOfWeek; }
    public void setDayOfWeek(int dayOfWeek) { this.dayOfWeek = dayOfWeek; }
    public String getOpeningTime() { return openingTime; }
    public void setOpeningTime(String openingTime) { this.openingTime = openingTime; }
    public String getClosingTime() { return closingTime; }
    public void setClosingTime(String closingTime) { this.closingTime = closingTime; }
    public boolean isClosed() { return closed; }
    public void setClosed(boolean closed) { this.closed = closed; }
}
