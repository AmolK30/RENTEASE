package com.rentease.controller;

import com.rentease.dto.BookingResponse;
import com.rentease.dto.DashboardStatsDto;
import com.rentease.dto.EquipmentResponse;
import com.rentease.dto.UserDto;
import com.rentease.service.AdminService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/stats")
    public ResponseEntity<DashboardStatsDto> getPlatformStats() {
        return ResponseEntity.ok(adminService.getPlatformStats());
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserDto>> getAllUsers() {
        return ResponseEntity.ok(adminService.getAllUsers());
    }

    @PutMapping("/users/{id}/toggle-active")
    public ResponseEntity<UserDto> toggleUserActive(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.toggleUserActive(id));
    }

    @GetMapping("/equipment")
    public ResponseEntity<List<EquipmentResponse>> getAllEquipment() {
        return ResponseEntity.ok(adminService.getAllEquipment());
    }

    @PutMapping("/equipment/{id}/verify")
    public ResponseEntity<EquipmentResponse> toggleVerifyEquipment(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.toggleVerifyEquipment(id));
    }

    @GetMapping("/bookings")
    public ResponseEntity<List<BookingResponse>> getAllBookings() {
        return ResponseEntity.ok(adminService.getAllBookings());
    }
}
