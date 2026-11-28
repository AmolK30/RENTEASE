# RentEase — Rental Equipment Marketplace

A full-stack Java & React equipment rental marketplace built with **Spring Boot 3**, **Spring Data JPA / Hibernate**, **PostgreSQL**, and **React 18**.

## Architecture

- **Backend (`backend/`)**: Controller &rarr; Service &rarr; Repository &rarr; PostgreSQL, secured with Spring Security &amp; JWT, documented via Swagger/OpenAPI.
- **Frontend (`frontend/`)**: React + Vite + React Router + Axios with an editorial commerce design system (`DM Serif Display`, `Plus Jakarta Sans`, `IBM Plex Mono`).
- **Database (`database/schema.sql`)**: Normalized PostgreSQL schema (`users`, `categories`, `equipment`, `bookings`) with automatic demo seeding on startup (`DataSeeder.java`).

## Core Features

- **Role-Based Authentication**: Customer, Equipment Owner, and Administrator roles with BCrypt password hashing and JWT tokens.
- **Equipment Marketplace**: Search by keyword, filter by category, city, and max daily price, and sort by newest or price.
- **Booking Engine & Overlap Prevention**: Automatic calculation of rental days, rental amount, and security deposit, plus database-level overlap checks against `APPROVED` and `ACTIVE` bookings.
- **Owner Operations**: Add, edit, and delete equipment listings; approve/reject requests; mark equipment as rented (`ACTIVE`) and returned (`COMPLETED`).
- **Admin Control Center**: Platform metrics, equipment verification, user activation/deactivation, and full booking oversight.

## Local Setup

### 1. PostgreSQL Database
Create the database in PostgreSQL:
```sql
CREATE DATABASE rentease;
```
Default credentials in `backend/src/main/resources/application.properties` are `postgres` / `postgres` (or set `DB_URL`, `DB_USER`, `DB_PASSWORD` environment variables).

### 2. Run Backend (Spring Boot)
```bash
cd backend
mvn spring-boot:run
```
API runs at `http://localhost:8080` and Swagger UI at `http://localhost:8080/swagger-ui.html`.

### 3. Run Frontend (React)
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`.

## Demo Accounts

All seeded demo accounts use password `Demo@123`:
- **Customer**: `customer@rentease.in`
- **Equipment Owner**: `owner@rentease.in`
- **Administrator**: `admin@rentease.in`
