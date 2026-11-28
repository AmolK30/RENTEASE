package com.rentease.service;

import com.rentease.dto.BookingRequest;
import com.rentease.dto.BookingResponse;
import com.rentease.entity.Booking;
import com.rentease.entity.BookingStatus;
import com.rentease.entity.Equipment;
import com.rentease.entity.Role;
import com.rentease.entity.User;
import com.rentease.exception.BadRequestException;
import com.rentease.exception.ResourceNotFoundException;
import com.rentease.exception.UnauthorizedException;
import com.rentease.repository.BookingRepository;
import com.rentease.repository.EquipmentRepository;
import com.rentease.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

@Service
public class BookingService {

    private static final List<BookingStatus> BLOCKING_STATUSES = List.of(
            BookingStatus.APPROVED,
            BookingStatus.ACTIVE
    );

    private final BookingRepository bookingRepository;
    private final EquipmentRepository equipmentRepository;
    private final UserRepository userRepository;

    public BookingService(
            BookingRepository bookingRepository,
            EquipmentRepository equipmentRepository,
            UserRepository userRepository
    ) {
        this.bookingRepository = bookingRepository;
        this.equipmentRepository = equipmentRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public BookingResponse createBooking(BookingRequest request, String customerEmail) {
        User customer = getUserByEmail(customerEmail);
        Equipment equipment = equipmentRepository.findById(request.getEquipmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Equipment not found."));

        if (!equipment.isAvailable() || !equipment.isVerified()) {
            throw new BadRequestException("This equipment is currently unavailable for rent.");
        }

        if (equipment.getOwner().getId().equals(customer.getId())) {
            throw new BadRequestException("You cannot book your own equipment listing.");
        }

        LocalDate today = LocalDate.now();
        LocalDate start = request.getStartDate();
        LocalDate end = request.getEndDate();

        if (start.isBefore(today)) {
            throw new BadRequestException("Start date cannot be in the past.");
        }
        if (!end.isAfter(start)) {
            throw new BadRequestException("End date must be at least 1 day after the start date.");
        }

        boolean hasOverlap = bookingRepository.existsOverlappingBooking(
                equipment.getId(), start, end, BLOCKING_STATUSES
        );
        if (hasOverlap) {
            throw new BadRequestException("Selected dates overlap with an existing confirmed booking.");
        }

        long rentalDays = ChronoUnit.DAYS.between(start, end);
        BigDecimal rentalAmount = equipment.getDailyPrice().multiply(BigDecimal.valueOf(rentalDays));
        BigDecimal securityDeposit = equipment.getSecurityDeposit();
        BigDecimal totalAmount = rentalAmount.add(securityDeposit);

        Booking booking = new Booking();
        booking.setBookingReference("RN-" + today.getYear() + "-" + UUID.randomUUID().toString().substring(0, 5).toUpperCase());
        booking.setEquipment(equipment);
        booking.setCustomer(customer);
        booking.setStartDate(start);
        booking.setEndDate(end);
        booking.setRentalDays(rentalDays);
        booking.setRentalAmount(rentalAmount);
        booking.setSecurityDeposit(securityDeposit);
        booking.setTotalAmount(totalAmount);
        booking.setStatus(BookingStatus.PENDING);
        booking.setCustomerNotes(request.getCustomerNotes());

        Booking saved = bookingRepository.save(booking);
        return BookingResponse.fromEntity(saved);
    }

    public List<BookingResponse> getMyBookings(String customerEmail) {
        User customer = getUserByEmail(customerEmail);
        return bookingRepository.findByCustomerIdOrderByCreatedAtDesc(customer.getId())
                .stream()
                .map(BookingResponse::fromEntity)
                .toList();
    }

    public List<BookingResponse> getOwnerBookings(String ownerEmail) {
        User owner = getUserByEmail(ownerEmail);
        return bookingRepository.findByEquipmentOwnerIdOrderByCreatedAtDesc(owner.getId())
                .stream()
                .map(BookingResponse::fromEntity)
                .toList();
    }

    public List<BookingResponse> getEquipmentBlockedDates(Long equipmentId) {
        return bookingRepository.findUpcomingBlockingBookings(equipmentId, BLOCKING_STATUSES, LocalDate.now())
                .stream()
                .map(BookingResponse::fromEntity)
                .toList();
    }

    @Transactional
    public BookingResponse approveBooking(Long bookingId, String ownerEmail, String remarks) {
        Booking booking = getBookingOrThrow(bookingId);
        verifyOwnerOrAdmin(booking, ownerEmail);

        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new BadRequestException("Only PENDING bookings can be approved.");
        }

        boolean hasOverlap = bookingRepository.existsOverlappingBooking(
                booking.getEquipment().getId(),
                booking.getStartDate(),
                booking.getEndDate(),
                BLOCKING_STATUSES
        );
        if (hasOverlap) {
            throw new BadRequestException("Cannot approve: dates now overlap with another confirmed booking.");
        }

        booking.setStatus(BookingStatus.APPROVED);
        booking.setOwnerRemarks(remarks);
        return BookingResponse.fromEntity(bookingRepository.save(booking));
    }

    @Transactional
    public BookingResponse rejectBooking(Long bookingId, String ownerEmail, String remarks) {
        Booking booking = getBookingOrThrow(bookingId);
        verifyOwnerOrAdmin(booking, ownerEmail);

        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new BadRequestException("Only PENDING bookings can be rejected.");
        }

        booking.setStatus(BookingStatus.REJECTED);
        booking.setOwnerRemarks(remarks);
        return BookingResponse.fromEntity(bookingRepository.save(booking));
    }

    @Transactional
    public BookingResponse markActive(Long bookingId, String ownerEmail) {
        Booking booking = getBookingOrThrow(bookingId);
        verifyOwnerOrAdmin(booking, ownerEmail);

        if (booking.getStatus() != BookingStatus.APPROVED) {
            throw new BadRequestException("Only APPROVED bookings can be marked as active/rented.");
        }

        booking.setStatus(BookingStatus.ACTIVE);
        return BookingResponse.fromEntity(bookingRepository.save(booking));
    }

    @Transactional
    public BookingResponse markCompleted(Long bookingId, String ownerEmail) {
        Booking booking = getBookingOrThrow(bookingId);
        verifyOwnerOrAdmin(booking, ownerEmail);

        if (booking.getStatus() != BookingStatus.ACTIVE) {
            throw new BadRequestException("Only ACTIVE rentals can be marked as completed/returned.");
        }

        booking.setStatus(BookingStatus.COMPLETED);
        return BookingResponse.fromEntity(bookingRepository.save(booking));
    }

    @Transactional
    public BookingResponse cancelBooking(Long bookingId, String customerEmail) {
        Booking booking = getBookingOrThrow(bookingId);
        User currentUser = getUserByEmail(customerEmail);

        if (!booking.getCustomer().getId().equals(currentUser.getId()) && currentUser.getRole() != Role.ADMIN) {
            throw new UnauthorizedException("You can only cancel your own bookings.");
        }

        if (booking.getStatus() != BookingStatus.PENDING && booking.getStatus() != BookingStatus.APPROVED) {
            throw new BadRequestException("Only PENDING or APPROVED bookings can be cancelled.");
        }

        booking.setStatus(BookingStatus.CANCELLED);
        return BookingResponse.fromEntity(bookingRepository.save(booking));
    }

    private Booking getBookingOrThrow(Long bookingId) {
        return bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + bookingId));
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
    }

    private void verifyOwnerOrAdmin(Booking booking, String userEmail) {
        User currentUser = getUserByEmail(userEmail);
        boolean isOwner = booking.getEquipment().getOwner().getId().equals(currentUser.getId());
        if (!isOwner && currentUser.getRole() != Role.ADMIN) {
            throw new UnauthorizedException("Only the equipment owner or administrator can update this booking.");
        }
    }
}
