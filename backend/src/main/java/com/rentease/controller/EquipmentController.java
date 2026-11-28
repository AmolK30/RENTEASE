package com.rentease.controller;

import com.rentease.dto.EquipmentRequest;
import com.rentease.dto.EquipmentResponse;
import com.rentease.service.EquipmentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/equipment")
public class EquipmentController {

    private final EquipmentService equipmentService;

    public EquipmentController(EquipmentService equipmentService) {
        this.equipmentService = equipmentService;
    }

    @GetMapping
    public ResponseEntity<List<EquipmentResponse>> searchEquipment(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false, defaultValue = "newest") String sortBy
    ) {
        return ResponseEntity.ok(
                equipmentService.searchEquipment(search, categoryId, location, maxPrice, sortBy)
        );
    }

    @GetMapping("/featured")
    public ResponseEntity<List<EquipmentResponse>> getFeaturedEquipment() {
        return ResponseEntity.ok(equipmentService.getFeaturedEquipment());
    }

    @GetMapping("/recent")
    public ResponseEntity<List<EquipmentResponse>> getRecentEquipment() {
        return ResponseEntity.ok(equipmentService.getRecentEquipment());
    }

    @GetMapping("/{id}")
    public ResponseEntity<EquipmentResponse> getEquipmentById(@PathVariable Long id) {
        return ResponseEntity.ok(equipmentService.getEquipmentById(id));
    }

    @GetMapping("/my")
    public ResponseEntity<List<EquipmentResponse>> getMyEquipment(Authentication authentication) {
        return ResponseEntity.ok(equipmentService.getOwnerEquipment(authentication.getName()));
    }

    @PostMapping
    public ResponseEntity<EquipmentResponse> createEquipment(
            @Valid @RequestBody EquipmentRequest request,
            Authentication authentication
    ) {
        return new ResponseEntity<>(
                equipmentService.createEquipment(request, authentication.getName()),
                HttpStatus.CREATED
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<EquipmentResponse> updateEquipment(
            @PathVariable Long id,
            @Valid @RequestBody EquipmentRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                equipmentService.updateEquipment(id, request, authentication.getName())
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEquipment(@PathVariable Long id, Authentication authentication) {
        equipmentService.deleteEquipment(id, authentication.getName());
        return ResponseEntity.noContent().build();
    }
}
