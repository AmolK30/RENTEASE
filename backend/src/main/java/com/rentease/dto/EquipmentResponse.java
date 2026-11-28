package com.rentease.dto;

import com.rentease.entity.Equipment;
import com.rentease.entity.EquipmentCondition;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public class EquipmentResponse {
    private Long id;
    private String name;
    private String description;
    private String serialCode;
    private Long categoryId;
    private String categoryName;
    private String categorySlug;
    private Long ownerId;
    private String ownerName;
    private String ownerCity;
    private BigDecimal dailyPrice;
    private BigDecimal securityDeposit;
    private String location;
    private EquipmentCondition condition;
    private boolean available;
    private boolean verified;
    private boolean featured;
    private String imageUrl;
    private LocalDateTime createdAt;

    public static EquipmentResponse fromEntity(Equipment e) {
        EquipmentResponse dto = new EquipmentResponse();
        dto.setId(e.getId());
        dto.setName(e.getName());
        dto.setDescription(e.getDescription());
        dto.setSerialCode(e.getSerialCode());
        dto.setCategoryId(e.getCategory().getId());
        dto.setCategoryName(e.getCategory().getName());
        dto.setCategorySlug(e.getCategory().getSlug());
        dto.setOwnerId(e.getOwner().getId());
        dto.setOwnerName(e.getOwner().getFullName());
        dto.setOwnerCity(e.getOwner().getCity());
        dto.setDailyPrice(e.getDailyPrice());
        dto.setSecurityDeposit(e.getSecurityDeposit());
        dto.setLocation(e.getLocation());
        dto.setCondition(e.getCondition());
        dto.setAvailable(e.isAvailable());
        dto.setVerified(e.isVerified());
        dto.setFeatured(e.isFeatured());
        dto.setImageUrl(e.getImageUrl());
        dto.setCreatedAt(e.getCreatedAt());
        return dto;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getSerialCode() {
        return serialCode;
    }

    public void setSerialCode(String serialCode) {
        this.serialCode = serialCode;
    }

    public Long getCategoryId() {
        return categoryId;
    }

    public void setCategoryId(Long categoryId) {
        this.categoryId = categoryId;
    }

    public String getCategoryName() {
        return categoryName;
    }

    public void setCategoryName(String categoryName) {
        this.categoryName = categoryName;
    }

    public String getCategorySlug() {
        return categorySlug;
    }

    public void setCategorySlug(String categorySlug) {
        this.categorySlug = categorySlug;
    }

    public Long getOwnerId() {
        return ownerId;
    }

    public void setOwnerId(Long ownerId) {
        this.ownerId = ownerId;
    }

    public String getOwnerName() {
        return ownerName;
    }

    public void setOwnerName(String ownerName) {
        this.ownerName = ownerName;
    }

    public String getOwnerCity() {
        return ownerCity;
    }

    public void setOwnerCity(String ownerCity) {
        this.ownerCity = ownerCity;
    }

    public BigDecimal getDailyPrice() {
        return dailyPrice;
    }

    public void setDailyPrice(BigDecimal dailyPrice) {
        this.dailyPrice = dailyPrice;
    }

    public BigDecimal getSecurityDeposit() {
        return securityDeposit;
    }

    public void setSecurityDeposit(BigDecimal securityDeposit) {
        this.securityDeposit = securityDeposit;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public EquipmentCondition getCondition() {
        return condition;
    }

    public void setCondition(EquipmentCondition condition) {
        this.condition = condition;
    }

    public boolean isAvailable() {
        return available;
    }

    public void setAvailable(boolean available) {
        this.available = available;
    }

    public boolean isVerified() {
        return verified;
    }

    public void setVerified(boolean verified) {
        this.verified = verified;
    }

    public boolean isFeatured() {
        return featured;
    }

    public void setFeatured(boolean featured) {
        this.featured = featured;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
