package com.rentease.repository;

import com.rentease.entity.Equipment;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface EquipmentRepository extends JpaRepository<Equipment, Long> {

    List<Equipment> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);

    List<Equipment> findByFeaturedTrueAndVerifiedTrueOrderByCreatedAtDesc();

    List<Equipment> findTop6ByVerifiedTrueOrderByCreatedAtDesc();

    @Query("SELECT e FROM Equipment e WHERE e.verified = true " +
            "AND (:search = '' OR LOWER(e.name) LIKE LOWER(CONCAT('%', :search, '%')) " +
            "     OR LOWER(e.description) LIKE LOWER(CONCAT('%', :search, '%'))) " +
            "AND (:categoryId IS NULL OR e.category.id = :categoryId) " +
            "AND (:location = '' OR LOWER(e.location) LIKE LOWER(CONCAT('%', :location, '%'))) " +
            "AND (:maxPrice IS NULL OR e.dailyPrice <= :maxPrice)")
    List<Equipment> searchEquipment(
            @Param("search") String search,
            @Param("categoryId") Long categoryId,
            @Param("location") String location,
            @Param("maxPrice") BigDecimal maxPrice,
            Sort sort);

    long countByVerifiedFalse();
}
