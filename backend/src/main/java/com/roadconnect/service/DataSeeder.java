package com.roadconnect.service;

import com.roadconnect.model.*;
import com.roadconnect.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.Map;

@Component
public class DataSeeder implements CommandLineRunner {
    private final ServiceCategoryRepository categoryRepo;
    private final UserRepository userRepo;
    private final ProviderProfileRepository providerRepo;
    private final ProviderServiceRepository serviceRepo;
    private final VehicleRepository vehicleRepo;
    private final ReviewRepository reviewRepo;
    private final PasswordEncoder passwordEncoder;

    @Value("${roadconnect.production:false}")
    private boolean production;

    @Value("${ADMIN_EMAIL:admin@roadconnect.example}")
    private String adminEmail;

    @Value("${ADMIN_PASSWORD:Admin@RoadConnect1}")
    private String adminPassword;

    public DataSeeder(
            ServiceCategoryRepository categoryRepo,
            UserRepository userRepo,
            ProviderProfileRepository providerRepo,
            ProviderServiceRepository serviceRepo,
            VehicleRepository vehicleRepo,
            ReviewRepository reviewRepo,
            PasswordEncoder passwordEncoder
    ) {
        this.categoryRepo = categoryRepo;
        this.userRepo = userRepo;
        this.providerRepo = providerRepo;
        this.serviceRepo = serviceRepo;
        this.vehicleRepo = vehicleRepo;
        this.reviewRepo = reviewRepo;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        seedCategory("Car Rentals", "car-rentals", "Self-drive and chauffeur-driven rental vehicles from local agencies.", "car");
        seedCategory("Cab Services", "cab-services", "Local and outstation cab providers for point-to-point and tourist travel.", "navigation");
        seedCategory("Roadside Assistance", "roadside-assistance", "On-site breakdown support, tyre puncture, battery jump-start, and towing.", "wrench");
        seedCategory("Automobile Repair Shops", "repair-shops", "Full-service workshops for engine, electrical, and mechanical repairs.", "settings");

        if (!userRepo.existsByEmailIgnoreCase(adminEmail)) {
            User admin = new User();
            admin.setFullName("RoadConnect Administrator");
            admin.setEmail(adminEmail.toLowerCase().trim());
            admin.setPhoneNumber("+919876543210");
            admin.setPasswordHash(passwordEncoder.encode(adminPassword));
            admin.setRole("admin");
            admin.setEmailVerified(true);
            userRepo.save(admin);
        }

        // Never seed fictional demo providers in production
        if (production || providerRepo.count() > 0) return;

        User customer = new User();
        customer.setFullName("Karthik Subramanian");
        customer.setEmail("customer@demo.roadconnect.example");
        customer.setPhoneNumber("+919840011223");
        customer.setPasswordHash(passwordEncoder.encode("Customer@123"));
        customer.setRole("customer");
        customer.setEmailVerified(true);
        userRepo.save(customer);

        Map<String, ServiceCategory> cats = Map.of(
                "car-rentals", categoryRepo.findBySlug("car-rentals").orElseThrow(),
                "cab-services", categoryRepo.findBySlug("cab-services").orElseThrow(),
                "roadside-assistance", categoryRepo.findBySlug("roadside-assistance").orElseThrow()
        );

        ProviderProfile p1 = createProvider("kovai.autocare@demo.roadconnect.example", "Muruganandam R", "+919842211001",
                "Kovai Roadside & Auto Care",
                "24/7 on-site tyre puncture, battery jump-start, and engine breakdown support near Mettupalayam & Black Thunder.",
                "42 Ooty Main Road, Mettupalayam", "Mettupalayam", "641301", 11.2995, 76.9355, "available");
        addService(p1, cats.get("roadside-assistance"), "On-site Tyre Puncture & Tube Repair", "tyre_puncture", true, 450.0);
        addService(p1, cats.get("roadside-assistance"), "Battery Jump-Start & Replacement", "battery_failure", true, 600.0);
        addService(p1, cats.get("roadside-assistance"), "Engine Breakdown Diagnosis", "engine_breakdown", true, 900.0);
        addReview(customer, p1, 5, "Reached near Mettupalayam within 20 minutes and fixed the puncture on-site.");

        ProviderProfile p2 = createProvider("nilgiri.rentals@demo.roadconnect.example", "Senthil Kumar", "+919842211002",
                "Nilgiri Hills Car Rentals & Cabs",
                "Well-maintained hatchbacks, SUVs, and 7-seater MPVs for Ooty, Coonoor, and Coimbatore trips.",
                "18 Bus Stand Road, Mettupalayam", "Mettupalayam", "641301", 11.3021, 76.9389, "available");
        addService(p2, cats.get("car-rentals"), "Self-Drive & Chauffeur Car Rentals", null, false, 1800.0);
        addService(p2, cats.get("cab-services"), "Hill Station & Airport Cab Service", null, false, 1200.0);
        addVehicle(p2, "Toyota Innova Crysta", "mpv", 7, "manual", "chauffeur_driven", 350.0, 3200.0);
        addVehicle(p2, "Maruti Swift", "hatchback", 5, "manual", "self_drive", 180.0, 1600.0);
        addReview(customer, p2, 5, "Clean 7-seater Innova for our Ooty family trip.");

        ProviderProfile p3 = createProvider("ooty.recovery@demo.roadconnect.example", "Aravind Raj", "+919842211003",
                "Ghat Road Towing & Recovery",
                "Specialized hill-road towing, starting issue support, and emergency mechanic dispatch.",
                "77 Coonoor Road, Mettupalayam", "Mettupalayam", "641305", 11.3105, 76.9250, "busy");
        addService(p3, cats.get("roadside-assistance"), "Flatbed Towing & Recovery", "towing", true, 2500.0);
        addService(p3, cats.get("roadside-assistance"), "Starting & Ignition Repair", "starting_issue", true, 750.0);
        addReview(customer, p3, 4, "Reliable recovery support on the ghat section.");

        ProviderProfile p4 = createProvider("coimbatore.cabs@demo.roadconnect.example", "Prakash V", "+919842211004",
                "Coimbatore Express Cabs",
                "Reliable local and outstation sedans and tempo travellers across Coimbatore and Nilgiris.",
                "105 Avinashi Road, Peelamedu", "Coimbatore", "641004", 11.0247, 77.0028, "available");
        addService(p4, cats.get("cab-services"), "Outstation & Local Cab Service", null, false, 1400.0);
        addService(p4, cats.get("car-rentals"), "Family SUV & Tempo Traveller Rentals", null, false, 2400.0);
        addVehicle(p4, "Maruti Dzire", "cab", 4, "manual", "chauffeur_driven", 200.0, 1800.0);
        addVehicle(p4, "Force Traveller 12-Seater", "tempo_traveller", 12, "manual", "chauffeur_driven", 500.0, 4800.0);
        addReview(customer, p4, 5, "Punctual pickup and transparent communication.");
    }

    private void seedCategory(String name, String slug, String desc, String icon) {
        if (categoryRepo.findBySlug(slug).isEmpty()) {
            ServiceCategory c = new ServiceCategory();
            c.setName(name);
            c.setSlug(slug);
            c.setDescription(desc);
            c.setIcon(icon);
            categoryRepo.save(c);
        }
    }

    private ProviderProfile createProvider(
            String email, String owner, String phone, String bName, String desc,
            String addr, String city, String postal, double lat, double lng, String avail
    ) {
        User u = new User();
        u.setFullName(owner);
        u.setEmail(email);
        u.setPhoneNumber(phone);
        u.setPasswordHash(passwordEncoder.encode("Partner@123"));
        u.setRole("provider");
        u.setEmailVerified(true);
        userRepo.save(u);

        ProviderProfile p = new ProviderProfile();
        p.setUserId(u.getId());
        p.setBusinessName(bName);
        p.setBusinessDescription(desc);
        p.setContactNumber(phone);
        p.setWhatsappNumber(phone);
        p.setBusinessAddress(addr);
        p.setCity(city);
        p.setState("Tamil Nadu");
        p.setPostalCode(postal);
        p.setLatitude(lat);
        p.setLongitude(lng);
        p.setServiceRadiusKm(25);
        p.setAvailabilityStatus(avail);
        p.setAvailabilityUpdatedAt(Instant.now());
        p.setVerificationStatus("approved");
        p.setActive(true);
        return providerRepo.save(p);
    }

    private void addService(ProviderProfile p, ServiceCategory cat, String name, String prob, boolean onsite, Double price) {
        ProviderServiceEntity s = new ProviderServiceEntity();
        s.setProviderId(p.getId());
        s.setCategoryId(cat.getId());
        s.setServiceName(name);
        s.setProblemType(prob);
        s.setSupportsOnSiteService(onsite);
        s.setIndicativePrice(price);
        serviceRepo.save(s);
    }

    private void addVehicle(ProviderProfile p, String name, String type, int seats, String trans, String rental, Double hr, Double day) {
        Vehicle v = new Vehicle();
        v.setProviderId(p.getId());
        v.setVehicleName(name);
        v.setVehicleType(type);
        v.setSeatingCapacity(seats);
        v.setTransmissionType(trans);
        v.setRentalType(rental);
        v.setIndicativeHourlyPrice(hr);
        v.setIndicativeDailyPrice(day);
        vehicleRepo.save(v);
    }

    private void addReview(User customer, ProviderProfile p, int rating, String comment) {
        Review r = new Review();
        r.setCustomerId(customer.getId());
        r.setProviderId(p.getId());
        r.setRating(rating);
        r.setComment(comment);
        reviewRepo.save(r);
    }
}
