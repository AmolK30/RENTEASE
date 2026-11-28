package com.rentease.repository;

import com.rentease.entity.Booking;
import com.rentease.entity.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByCustomerIdOrderByCreatedAtDesc(Long customerId);

    List<Booking> findByEquipmentOwnerIdOrderByCreatedAtDesc(Long ownerId);

    List<Booking> findAllByOrderByCreatedAtDesc();

    long countByStatus(BookingStatus status);

    @Query("SELECT COUNT(b) > 0 FROM Booking b " +
           "WHERE b.equipment.id = :equipmentId " +
           "AND b.status IN :blockingStatuses " +
           "AND b.startDate <= :endDate " +
           "AND b.endDate >= :startDate")
    boolean existsOverlappingBooking(
            @Param("equipmentId") Long equipmentId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate,
            @Param("blockingStatuses") List<BookingStatus> blockingStatuses
    );

    @Query("SELECT b FROM Booking b " +
           "WHERE b.equipment.id = :equipmentId " +
           "AND b.status IN :blockingStatuses " +
           "AND b.endDate >= :today " +
           "ORDER BY b.startDate ASC")
    List<Booking> findUpcomingBlockingBookings(
            @Param("equipmentId") Long equipmentId,
            @Param("blockingStatuses") List<BookingStatus> blockingStatuses,
            @Param("today") LocalDate today
    );
}
