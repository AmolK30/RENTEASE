package com.rentease.controller;

import com.rentease.dto.BookingRequest;
import com.rentease.dto.BookingResponse;
import com.rentease.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    public ResponseEntity<BookingResponse> createBooking(
            @Valid @RequestBody BookingRequest request,
            Authentication authentication
    ) {
        return new ResponseEntity<>(
                bookingService.createBooking(request, authentication.getName()),
                HttpStatus.CREATED
        );
    }

    @GetMapping("/my")
    public ResponseEntity<List<BookingResponse>> getMyBookings(Authentication authentication) {
        return ResponseEntity.ok(bookingService.getMyBookings(authentication.getName()));
    }

    @GetMapping("/owner")
    public ResponseEntity<List<BookingResponse>> getOwnerBookings(Authentication authentication) {
        return ResponseEntity.ok(bookingService.getOwnerBookings(authentication.getName()));
    }

    @GetMapping("/equipment/{equipmentId}/blocked")
    public ResponseEntity<List<BookingResponse>> getBlockedDates(@PathVariable Long equipmentId) {
        return ResponseEntity.ok(bookingService.getEquipmentBlockedDates(equipmentId));
    }

    @PutMapping("/{id}/approve")
    public ResponseEntity<BookingResponse> approveBooking(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body,
            Authentication authentication
    ) {
        String remarks = body != null ? body.get("remarks") : null;
        return ResponseEntity.ok(bookingService.approveBooking(id, authentication.getName(), remarks));
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<BookingResponse> rejectBooking(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body,
            Authentication authentication
    ) {
        String remarks = body != null ? body.get("remarks") : null;
        return ResponseEntity.ok(bookingService.rejectBooking(id, authentication.getName(), remarks));
    }

    @PutMapping("/{id}/active")
    public ResponseEntity<BookingResponse> markActive(@PathVariable Long id, Authentication authentication) {
        return ResponseEntity.ok(bookingService.markActive(id, authentication.getName()));
    }

    @PutMapping("/{id}/complete")
    public ResponseEntity<BookingResponse> markCompleted(@PathVariable Long id, Authentication authentication) {
        return ResponseEntity.ok(bookingService.markCompleted(id, authentication.getName()));
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<BookingResponse> cancelBooking(@PathVariable Long id, Authentication authentication) {
        return ResponseEntity.ok(bookingService.cancelBooking(id, authentication.getName()));
    }
}
