package com.anaverse.healthcare.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "appointments")
public class Appointment {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, unique = true, length = 20)
    private String reference;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "doctor_id")
    private Doctor doctor;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "patient_id")
    private User patient;
    @Column(name = "patient_name", nullable = false, length = 120)
    private String patientName;
    @Column(name = "patient_email", nullable = false, length = 160)
    private String patientEmail;
    @Column(name = "patient_phone", nullable = false, length = 30)
    private String patientPhone;
    @Column(name = "appointment_date", nullable = false)
    private LocalDate date;
    @Column(name = "appointment_time", nullable = false)
    private LocalTime time;
    @Column(length = 500)
    private String reason;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20)
    private AppointmentStatus status = AppointmentStatus.PENDING;
    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public String getReference() { return reference; }
    public void setReference(String v) { this.reference = v; }
    public Doctor getDoctor() { return doctor; }
    public void setDoctor(Doctor v) { this.doctor = v; }
    public User getPatient() { return patient; }
    public void setPatient(User v) { this.patient = v; }
    public String getPatientName() { return patientName; }
    public void setPatientName(String v) { this.patientName = v; }
    public String getPatientEmail() { return patientEmail; }
    public void setPatientEmail(String v) { this.patientEmail = v; }
    public String getPatientPhone() { return patientPhone; }
    public void setPatientPhone(String v) { this.patientPhone = v; }
    public LocalDate getDate() { return date; }
    public void setDate(LocalDate v) { this.date = v; }
    public LocalTime getTime() { return time; }
    public void setTime(LocalTime v) { this.time = v; }
    public String getReason() { return reason; }
    public void setReason(String v) { this.reason = v; }
    public AppointmentStatus getStatus() { return status; }
    public void setStatus(AppointmentStatus v) { this.status = v; }
    public Instant getCreatedAt() { return createdAt; }
}
