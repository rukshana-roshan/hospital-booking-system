package com.anaverse.healthcare.dto;

import com.anaverse.healthcare.domain.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

/** All request / response payloads in one place for easy discovery. */
public final class Dtos {
    private Dtos() {}

    // ---------- Auth ----------
    public record RegisterRequest(
            @NotBlank @Size(max = 120) String fullName,
            @NotBlank @Email @Size(max = 160) String email,
            @NotBlank @Pattern(regexp = "^[+0-9 ]{9,20}$", message = "Enter a valid phone number") String phone,
            @NotBlank @Size(min = 8, max = 72, message = "Password must be 8-72 characters") String password) {}

    public record LoginRequest(@NotBlank @Email String email, @NotBlank String password) {}

    public record UserResponse(Long id, String fullName, String email, String phone, Role role) {
        public static UserResponse of(User u) {
            return new UserResponse(u.getId(), u.getFullName(), u.getEmail(), u.getPhone(), u.getRole());
        }
    }

    // ---------- Doctors ----------
    public record DoctorResponse(Long id, String slug, String fullName, String specialty, String serviceSlug,
                                 String qualifications, int experienceYears, String bio, List<String> languages,
                                 BigDecimal consultationFee, String imagePath, List<String> availableDays,
                                 @JsonFormat(pattern = "HH:mm") LocalTime startTime,
                                 @JsonFormat(pattern = "HH:mm") LocalTime endTime, int slotMinutes) {
        public static DoctorResponse of(Doctor d) {
            List<String> langs = d.getLanguages() == null ? List.of()
                    : List.of(d.getLanguages().split("\\s*,\\s*"));
            List<String> days = d.availableDaySet().stream().sorted().map(Enum::name).toList();
            return new DoctorResponse(d.getId(), d.getSlug(), d.getFullName(), d.getSpecialty(), d.getServiceSlug(),
                    d.getQualifications(), d.getExperienceYears(), d.getBio(), langs, d.getConsultationFee(),
                    d.getImagePath(), days, d.getStartTime(), d.getEndTime(), d.getSlotMinutes());
        }
    }

    public record SlotResponse(@JsonFormat(pattern = "HH:mm") LocalTime time, boolean available) {}

    // ---------- Appointments ----------
    public record CreateAppointmentRequest(
            @NotNull Long doctorId,
            @NotNull @FutureOrPresent LocalDate date,
            @NotNull @JsonFormat(pattern = "HH:mm") LocalTime time,
            @NotBlank @Size(max = 120) String patientName,
            @NotBlank @Email @Size(max = 160) String patientEmail,
            @NotBlank @Pattern(regexp = "^[+0-9 ]{9,20}$", message = "Enter a valid phone number") String patientPhone,
            @Size(max = 500) String reason) {}

    public record UpdateStatusRequest(@NotNull AppointmentStatus status) {}

    public record AppointmentResponse(Long id, String reference, Long doctorId, String doctorName, String doctorSlug,
                                      String specialty, String patientName, String patientEmail, String patientPhone,
                                      LocalDate date, @JsonFormat(pattern = "HH:mm") LocalTime time, String reason,
                                      AppointmentStatus status, Instant createdAt,
                                      PaymentStatus paymentStatus, BigDecimal amount, Boolean refundRequired) {
        public static AppointmentResponse of(Appointment a) { return of(a, null); }

        public static AppointmentResponse of(Appointment a, Payment p) {
            Doctor d = a.getDoctor();
            return new AppointmentResponse(a.getId(), a.getReference(), d.getId(), d.getFullName(), d.getSlug(),
                    d.getSpecialty(), a.getPatientName(), a.getPatientEmail(), a.getPatientPhone(), a.getDate(),
                    a.getTime(), a.getReason(), a.getStatus(), a.getCreatedAt(),
                    p == null ? null : p.getStatus(), p == null ? null : p.getAmount(),
                    p == null ? null : p.isRefundRequired());
        }
    }

    // ---------- Payments ----------
    /** Public status for a booking reference: no patient personal details. */
    public record PaymentSummary(String reference, AppointmentStatus appointmentStatus, PaymentStatus paymentStatus,
                                 BigDecimal amount, String currency, Instant expiresAt, String doctorName,
                                 String specialty, LocalDate date, @JsonFormat(pattern = "HH:mm") LocalTime time,
                                 boolean testMode, String cardLast4) {}

    /** Payment receipt. Only returned to the patient (email or account), or to staff. */
    public record ReceiptResponse(String receiptNumber, String reference, Instant paidAt, String patientName,
                                  String patientEmail, String patientPhone, String doctorName, String specialty,
                                  LocalDate date, @JsonFormat(pattern = "HH:mm") LocalTime time, String description,
                                  BigDecimal amount, String currency, String method, String cardLast4,
                                  String providerPaymentId, boolean testMode, boolean refundRequired) {}

    public record CheckoutRequest(@NotBlank @Size(max = 20) String reference) {}

    /** mode "payhere": browser must POST `fields` to `actionUrl`. mode "test": show the labelled test card form. */
    public record CheckoutResponse(String mode, String actionUrl, java.util.Map<String, String> fields) {}

    public record TestPaymentRequest(@NotBlank @Size(max = 20) String reference, boolean success,
                                     @Pattern(regexp = "^\\d{4}$") String cardLast4) {}

    // ---------- Contact ----------
    public record ContactRequest(
            @NotBlank @Size(max = 120) String fullName,
            @NotBlank @Email @Size(max = 160) String email,
            @Size(max = 30) String phone,
            @NotBlank @Size(max = 160) String subject,
            @NotBlank @Size(min = 10, max = 4000) String message) {}

    public record ContactResponse(Long id, String fullName, String email, String phone, String subject,
                                  String message, boolean handled, Instant createdAt) {
        public static ContactResponse of(ContactMessage m) {
            return new ContactResponse(m.getId(), m.getFullName(), m.getEmail(), m.getPhone(), m.getSubject(),
                    m.getMessage(), m.isHandled(), m.getCreatedAt());
        }
    }

    // ---------- Admin ----------
    public record AdminStats(long patients, long doctors, long appointmentsToday, long pending, long confirmed,
                             long completed, long cancelled, long unreadMessages) {}

    public record UpdateRoleRequest(@NotNull Role role) {}

    public record ApiError(int status, String message, java.util.Map<String, String> fieldErrors) {}
}
