package com.roadconnect.model;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "vehicles")
public class Vehicle {
    @Id
    private String id = UUID.randomUUID().toString();

    @Column(nullable = false)
    private String providerId;

    @Column(nullable = false, length = 120)
    private String vehicleName;

    @Column(nullable = false, length = 30)
    private String vehicleType;

    @Column(nullable = false)
    private int seatingCapacity;

    @Column(nullable = false, length = 20)
    private String transmissionType = "manual";

    @Column(nullable = false, length = 30)
    private String rentalType = "both";

    private Double indicativeHourlyPrice;
    private Double indicativeDailyPrice;

    @Column(length = 500)
    private String imageUrl;

    @Column(nullable = false, length = 30)
    private String availabilityStatus = "available";

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getProviderId() { return providerId; }
    public void setProviderId(String providerId) { this.providerId = providerId; }
    public String getVehicleName() { return vehicleName; }
    public void setVehicleName(String vehicleName) { this.vehicleName = vehicleName; }
    public String getVehicleType() { return vehicleType; }
    public void setVehicleType(String vehicleType) { this.vehicleType = vehicleType; }
    public int getSeatingCapacity() { return seatingCapacity; }
    public void setSeatingCapacity(int seatingCapacity) { this.seatingCapacity = seatingCapacity; }
    public String getTransmissionType() { return transmissionType; }
    public void setTransmissionType(String transmissionType) { this.transmissionType = transmissionType; }
    public String getRentalType() { return rentalType; }
    public void setRentalType(String rentalType) { this.rentalType = rentalType; }
    public Double getIndicativeHourlyPrice() { return indicativeHourlyPrice; }
    public void setIndicativeHourlyPrice(Double indicativeHourlyPrice) { this.indicativeHourlyPrice = indicativeHourlyPrice; }
    public Double getIndicativeDailyPrice() { return indicativeDailyPrice; }
    public void setIndicativeDailyPrice(Double indicativeDailyPrice) { this.indicativeDailyPrice = indicativeDailyPrice; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public String getAvailabilityStatus() { return availabilityStatus; }
    public void setAvailabilityStatus(String availabilityStatus) { this.availabilityStatus = availabilityStatus; }
}
