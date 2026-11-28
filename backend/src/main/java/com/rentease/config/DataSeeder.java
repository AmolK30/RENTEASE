package com.rentease.config;

import com.rentease.entity.*;
import com.rentease.repository.BookingRepository;
import com.rentease.repository.CategoryRepository;
import com.rentease.repository.EquipmentRepository;
import com.rentease.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final EquipmentRepository equipmentRepository;
    private final BookingRepository bookingRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(
            UserRepository userRepository,
            CategoryRepository categoryRepository,
            EquipmentRepository equipmentRepository,
            BookingRepository bookingRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.equipmentRepository = equipmentRepository;
        this.bookingRepository = bookingRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (categoryRepository.count() > 0) {
            return;
        }

        // 1. Seed Categories
        Category photography = categoryRepository.save(new Category("Photography & Camera", "photography-camera", "Cinema cameras, mirrorless bodies, lenses, and studio lighting"));
        Category laptops = categoryRepository.save(new Category("Laptops & Computing", "laptops-computing", "Workstations, MacBooks, monitors, and creative tablets"));
        Category construction = categoryRepository.save(new Category("Construction Tools", "construction-tools", "Rotary hammers, laser levels, drills, and power generators"));
        Category agriculture = categoryRepository.save(new Category("Agricultural Equipment", "agricultural-equipment", "Tillers, sprayers, brush cutters, and soil testing gear"));
        Category audio = categoryRepository.save(new Category("Event & Sound Gear", "event-sound", "PA speakers, wireless mics, mixers, and stage lighting"));
        Category sports = categoryRepository.save(new Category("Sports & Outdoor", "sports-outdoor", "Trekking tents, kayaks, mountain bikes, and action gear"));
        Category education = categoryRepository.save(new Category("Educational & Lab", "educational-lab", "3D printers, oscilloscopes, projectors, and robotics kits"));

        // 2. Seed Demo Users
        User customer = createUser("Aarav Sharma", "customer@rentease.in", "Demo@123", "+91 98201 44120", "Pune", Role.CUSTOMER);
        User owner1 = createUser("Vikram Deshmukh", "owner@rentease.in", "Demo@123", "+91 98220 55310", "Pune", Role.OWNER);
        User owner2 = createUser("Meera Nair", "meera.rentals@rentease.in", "Demo@123", "+91 98450 77890", "Bengaluru", Role.OWNER);
        createUser("Rohan Kulkarni", "admin@rentease.in", "Demo@123", "+91 98111 00999", "Mumbai", Role.ADMIN);

        // 3. Seed 15 Realistic Equipment Listings
        Equipment eq1 = createEquipment("Sony Alpha A7 IV Mirrorless Kit", "Full-frame 33MP hybrid camera with 24-70mm f/2.8 GM II lens, dual batteries, and weather-sealed body for commercial shoots.", "RE-CAM-0101", photography, owner1, "1850", "8000", "Pune, Maharashtra", EquipmentCondition.EXCELLENT, true, "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80");
        Equipment eq2 = createEquipment("DJI Ronin RS3 Pro Gimbal", "Carbon-fiber 3-axis cinema stabilizer supporting up to 4.5kg payloads with automated axis locks and LiDAR focus support.", "RE-CAM-0102", photography, owner1, "950", "4000", "Pune, Maharashtra", EquipmentCondition.EXCELLENT, false, "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=900&q=80");
        Equipment eq3 = createEquipment("Godox SL-200W II Studio Light Pair", "Dual 200W daylight-balanced LED studio lights with Bowens softboxes, heavy-duty C-stands, and wireless trigger.", "RE-CAM-0103", photography, owner2, "750", "3000", "Bengaluru, Karnataka", EquipmentCondition.GOOD, false, "https://images.unsplash.com/photo-1527011046414-4781f1f94f8c?auto=format&fit=crop&w=900&q=80");

        Equipment eq4 = createEquipment("Apple MacBook Pro 16 M3 Max", "36GB unified memory, 1TB SSD, Liquid Retina XDR display. Ideal for 4K video editing, 3D rendering, and software sprints.", "RE-CMP-0201", laptops, owner2, "2200", "15000", "Bengaluru, Karnataka", EquipmentCondition.EXCELLENT, true, "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80");
        Equipment eq5 = createEquipment("Dell UltraSharp 32 4K USB-C Hub Monitor", "Color-calibrated IPS Black 4K display with 90W power delivery and ergonomic stand for temporary studio desks.", "RE-CMP-0202", laptops, owner1, "650", "3500", "Mumbai, Maharashtra", EquipmentCondition.EXCELLENT, false, "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=900&q=80");

        Equipment eq6 = createEquipment("Bosch GBH 2-26 Rotary Hammer Drill", "800W SDS-plus heavy-duty rotary hammer with chisel function, depth gauge, and masonry bit set for concrete work.", "RE-CON-0301", construction, owner1, "550", "2500", "Pune, Maharashtra", EquipmentCondition.GOOD, true, "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=900&q=80");
        Equipment eq7 = createEquipment("DeWalt 12-Line Green Laser Level", "360-degree self-leveling cross-line laser with magnetic bracket and 30m indoor working range for precision tiling.", "RE-CON-0302", construction, owner2, "480", "2000", "Hyderabad, Telangana", EquipmentCondition.EXCELLENT, false, "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?auto=format&fit=crop&w=900&q=80");
        Equipment eq8 = createEquipment("Honda EU22i Silent Inverter Generator", "2.2kVA portable silent inverter generator delivering clean sine-wave power for outdoor sites and mobile production.", "RE-CON-0303", construction, owner1, "1400", "6000", "Pune, Maharashtra", EquipmentCondition.GOOD, false, "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=900&q=80");

        Equipment eq9 = createEquipment("Honda FJ500 Petrol Power Tiller", "5.5 HP compact rotary tiller built for orchard weeding, vegetable beds, and medium-scale soil preparation.", "RE-AGR-0401", agriculture, owner1, "1350", "5000", "Nashik, Maharashtra", EquipmentCondition.GOOD, true, "https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=900&q=80");
        Equipment eq10 = createEquipment("Stihl FS 250 Heavy Brush Cutter", "40.2cc commercial brush cutter with metal blade and nylon head for clearing dense weeds and farm borders.", "RE-AGR-0402", agriculture, owner2, "600", "2000", "Coimbatore, Tamil Nadu", EquipmentCondition.EXCELLENT, false, "https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=900&q=80");

        Equipment eq11 = createEquipment("JBL EON715 Active PA Speaker Pair", "Dual 15-inch 1300W powered PA speakers with tripod stands, XLR cables, and Bluetooth DSP control for 200-person events.", "RE-AUD-0501", audio, owner2, "1600", "6000", "Bengaluru, Karnataka", EquipmentCondition.EXCELLENT, true, "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=900&q=80");
        Equipment eq12 = createEquipment("Yamaha MG12XU 12-Channel Mixer", "Analog mixing console with SPX digital effects, D-PRE mic preamps, and USB audio interface for live conferences.", "RE-AUD-0502", audio, owner1, "700", "3000", "Mumbai, Maharashtra", EquipmentCondition.EXCELLENT, false, "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=900&q=80");

        Equipment eq13 = createEquipment("Quechua 4-Person Expedition Tent", "Weatherproof alpine dome tent with aluminum poles, dual vestibules, and -5C sleeping mat set for Sahyadri treks.", "RE-SPT-0601", sports, owner1, "450", "1500", "Pune, Maharashtra", EquipmentCondition.GOOD, false, "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=900&q=80");
        Equipment eq14 = createEquipment("Trek Marlin 7 Gen 3 Mountain Bike", "29-inch trail hardtail with RockShox Judy fork, Shimano Deore 10-speed drivetrain, and hydraulic disc brakes.", "RE-SPT-0602", sports, owner2, "850", "3500", "Bengaluru, Karnataka", EquipmentCondition.EXCELLENT, false, "https://images.unsplash.com/photo-1532298229144-0ec0c57515c7?auto=format&fit=crop&w=900&q=80");

        Equipment eq15 = createEquipment("Bambu Lab P1S 3D Printer Enclosure", "High-speed CoreXY 3D printer with AMS multi-material unit for engineering prototypes and final-year academic models.", "RE-EDU-0701", education, owner2, "900", "4500", "Bengaluru, Karnataka", EquipmentCondition.EXCELLENT, true, "https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?auto=format&fit=crop&w=900&q=80");
        Equipment eq16 = createEquipment("Epson EB-FH52 4000-Lumen Projector", "Full HD 1080p wireless conference projector with 100-inch portable tripod screen for workshops and seminars.", "RE-EDU-0702", education, owner1, "800", "3500", "Pune, Maharashtra", EquipmentCondition.EXCELLENT, false, "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=900&q=80");

        equipmentRepository.saveAll(List.of(eq1, eq2, eq3, eq4, eq5, eq6, eq7, eq8, eq9, eq10, eq11, eq12, eq13, eq14, eq15, eq16));

        // 4. Seed Realistic Sample Bookings
        LocalDate today = LocalDate.now();
        createBooking("RN-2026-00101", eq1, customer, today.plusDays(4), today.plusDays(7), BookingStatus.PENDING, "Need for a 3-day architectural documentary shoot in Pune.");
        createBooking("RN-2026-00102", eq4, customer, today.plusDays(10), today.plusDays(14), BookingStatus.APPROVED, "Video post-production sprint for client deliverables.");
        createBooking("RN-2026-00103", eq6, customer, today.minusDays(1), today.plusDays(2), BookingStatus.ACTIVE, "Studio renovation mounting work.");
        createBooking("RN-2026-00104", eq11, customer, today.minusDays(12), today.minusDays(10), BookingStatus.COMPLETED, "College annual tech symposium main hall audio.");
    }

    private User createUser(String name, String email, String rawPassword, String phone, String city, Role role) {
        User u = new User();
        u.setFullName(name);
        u.setEmail(email);
        u.setPassword(passwordEncoder.encode(rawPassword));
        u.setPhone(phone);
        u.setCity(city);
        u.setRole(role);
        u.setActive(true);
        return userRepository.save(u);
    }

    private Equipment createEquipment(
            String name, String description, String serial, Category category, User owner,
            String dailyPrice, String deposit, String location, EquipmentCondition condition,
            boolean featured, String imageUrl
    ) {
        Equipment e = new Equipment();
        e.setName(name);
        e.setDescription(description);
        e.setSerialCode(serial);
        e.setCategory(category);
        e.setOwner(owner);
        e.setDailyPrice(new BigDecimal(dailyPrice));
        e.setSecurityDeposit(new BigDecimal(deposit));
        e.setLocation(location);
        e.setCondition(condition);
        e.setAvailable(true);
        e.setVerified(true);
        e.setFeatured(featured);
        e.setImageUrl(imageUrl);
        return e;
    }

    private void createBooking(
            String ref, Equipment eq, User customer, LocalDate start, LocalDate end,
            BookingStatus status, String notes
    ) {
        long days = java.time.temporal.ChronoUnit.DAYS.between(start, end);
        BigDecimal rental = eq.getDailyPrice().multiply(BigDecimal.valueOf(days));
        BigDecimal total = rental.add(eq.getSecurityDeposit());

        Booking b = new Booking();
        b.setBookingReference(ref);
        b.setEquipment(eq);
        b.setCustomer(customer);
        b.setStartDate(start);
        b.setEndDate(end);
        b.setRentalDays(days);
        b.setRentalAmount(rental);
        b.setSecurityDeposit(eq.getSecurityDeposit());
        b.setTotalAmount(total);
        b.setStatus(status);
        b.setCustomerNotes(notes);
        bookingRepository.save(b);
    }
}
