package com.rentease.service;

import com.rentease.dto.EquipmentRequest;
import com.rentease.dto.EquipmentResponse;
import com.rentease.entity.Category;
import com.rentease.entity.Equipment;
import com.rentease.entity.Role;
import com.rentease.entity.User;
import com.rentease.exception.BadRequestException;
import com.rentease.exception.ResourceNotFoundException;
import com.rentease.exception.UnauthorizedException;
import com.rentease.repository.CategoryRepository;
import com.rentease.repository.EquipmentRepository;
import com.rentease.repository.UserRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
public class EquipmentService {

    private final EquipmentRepository equipmentRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    public EquipmentService(
            EquipmentRepository equipmentRepository,
            CategoryRepository categoryRepository,
            UserRepository userRepository
    ) {
        this.equipmentRepository = equipmentRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
    }

    public List<EquipmentResponse> searchEquipment(
            String search,
            Long categoryId,
            String location,
            BigDecimal maxPrice,
            String sortBy
    ) {
        Sort sort = switch (sortBy != null ? sortBy : "newest") {
            case "price_asc" -> Sort.by(Sort.Direction.ASC, "dailyPrice");
            case "price_desc" -> Sort.by(Sort.Direction.DESC, "dailyPrice");
            default -> Sort.by(Sort.Direction.DESC, "createdAt");
        };

        String cleanSearch = (search != null && !search.isBlank()) ? search.trim() : "";
        String cleanLocation = (location != null && !location.isBlank()) ? location.trim() : "";

        return equipmentRepository.searchEquipment(cleanSearch, categoryId, cleanLocation, maxPrice, sort)
                .stream()
                .map(EquipmentResponse::fromEntity)
                .toList();
    }

    public List<EquipmentResponse> getFeaturedEquipment() {
        return equipmentRepository.findByFeaturedTrueAndVerifiedTrueOrderByCreatedAtDesc()
                .stream()
                .map(EquipmentResponse::fromEntity)
                .toList();
    }

    public List<EquipmentResponse> getRecentEquipment() {
        return equipmentRepository.findTop6ByVerifiedTrueOrderByCreatedAtDesc()
                .stream()
                .map(EquipmentResponse::fromEntity)
                .toList();
    }

    public EquipmentResponse getEquipmentById(Long id) {
        Equipment equipment = equipmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Equipment not found with ID: " + id));
        return EquipmentResponse.fromEntity(equipment);
    }

    public List<EquipmentResponse> getOwnerEquipment(String ownerEmail) {
        User owner = getUserByEmail(ownerEmail);
        return equipmentRepository.findByOwnerIdOrderByCreatedAtDesc(owner.getId())
                .stream()
                .map(EquipmentResponse::fromEntity)
                .toList();
    }

    @Transactional
    public EquipmentResponse createEquipment(EquipmentRequest request, String ownerEmail) {
        User owner = getUserByEmail(ownerEmail);
        if (owner.getRole() != Role.OWNER && owner.getRole() != Role.ADMIN) {
            throw new UnauthorizedException("Only equipment owners or administrators can add listings.");
        }

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found."));

        Equipment equipment = new Equipment();
        equipment.setName(request.getName().trim());
        equipment.setDescription(request.getDescription().trim());
        equipment.setCategory(category);
        equipment.setOwner(owner);
        equipment.setDailyPrice(request.getDailyPrice());
        equipment.setSecurityDeposit(request.getSecurityDeposit());
        equipment.setLocation(request.getLocation().trim());
        equipment.setCondition(request.getCondition());
        equipment.setAvailable(request.isAvailable());
        equipment.setFeatured(request.isFeatured());
        equipment.setVerified(true);
        equipment.setImageUrl(request.getImageUrl());
        equipment.setSerialCode("RE-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase());

        Equipment saved = equipmentRepository.save(equipment);
        return EquipmentResponse.fromEntity(saved);
    }

    @Transactional
    public EquipmentResponse updateEquipment(Long id, EquipmentRequest request, String userEmail) {
        Equipment equipment = equipmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Equipment not found with ID: " + id));
        User currentUser = getUserByEmail(userEmail);

        if (!equipment.getOwner().getId().equals(currentUser.getId()) && currentUser.getRole() != Role.ADMIN) {
            throw new UnauthorizedException("You can only edit your own equipment listings.");
        }

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found."));

        equipment.setName(request.getName().trim());
        equipment.setDescription(request.getDescription().trim());
        equipment.setCategory(category);
        equipment.setDailyPrice(request.getDailyPrice());
        equipment.setSecurityDeposit(request.getSecurityDeposit());
        equipment.setLocation(request.getLocation().trim());
        equipment.setCondition(request.getCondition());
        equipment.setAvailable(request.isAvailable());
        equipment.setFeatured(request.isFeatured());
        if (request.getImageUrl() != null && !request.getImageUrl().isBlank()) {
            equipment.setImageUrl(request.getImageUrl());
        }

        Equipment updated = equipmentRepository.save(equipment);
        return EquipmentResponse.fromEntity(updated);
    }

    @Transactional
    public void deleteEquipment(Long id, String userEmail) {
        Equipment equipment = equipmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Equipment not found with ID: " + id));
        User currentUser = getUserByEmail(userEmail);

        if (!equipment.getOwner().getId().equals(currentUser.getId()) && currentUser.getRole() != Role.ADMIN) {
            throw new UnauthorizedException("You can only delete your own equipment listings.");
        }

        try {
            equipmentRepository.delete(equipment);
        } catch (Exception ex) {
            throw new BadRequestException("Cannot delete equipment with existing bookings. Mark it unavailable instead.");
        }
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
    }
}
