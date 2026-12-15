package com.anaverse.healthcare.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalTime;
import java.util.Arrays;
import java.util.Set;
import java.util.stream.Collectors;

@Entity
@Table(name = "doctors")
public class Doctor {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @OneToOne(fetch = FetchType.LAZY) @JoinColumn(name = "user_id")
    private User user;
    @Column(nullable = false, unique = true, length = 120)
    private String slug;
    @Column(name = "full_name", nullable = false, length = 120)
    private String fullName;
    @Column(nullable = false, length = 80)
    private String specialty;
    @Column(name = "service_slug", nullable = false, length = 80)
    private String serviceSlug;
    @Column(nullable = false)
    private String qualifications;
    @Column(name = "experience_years", nullable = false)
    private int experienceYears;
    @Column(columnDefinition = "TEXT")
    private String bio;
    @Column(length = 120)
    private String languages;
    @Column(name = "consultation_fee", nullable = false, precision = 10, scale = 2)
    private BigDecimal consultationFee;
    @Column(name = "image_path")
    private String imagePath;
    /** Comma separated ISO day names, e.g. "MONDAY,WEDNESDAY,FRIDAY" */
    @Column(name = "available_days", nullable = false, length = 80)
    private String availableDays;
    @Column(name = "start_time", nullable = false)
    private LocalTime startTime;
    @Column(name = "end_time", nullable = false)
    private LocalTime endTime;
    @Column(name = "slot_minutes", nullable = false)
    private int slotMinutes = 20;
    @Column(nullable = false)
    private boolean active = true;

    public Set<DayOfWeek> availableDaySet() {
        return Arrays.stream(availableDays.split(","))
                .map(String::trim).filter(s -> !s.isEmpty())
                .map(DayOfWeek::valueOf).collect(Collectors.toSet());
    }

    public Long getId() { return id; }
    public User getUser() { return user; }
    public void setUser(User v) { this.user = v; }
    public String getSlug() { return slug; }
    public void setSlug(String v) { this.slug = v; }
    public String getFullName() { return fullName; }
    public void setFullName(String v) { this.fullName = v; }
    public String getSpecialty() { return specialty; }
    public void setSpecialty(String v) { this.specialty = v; }
    public String getServiceSlug() { return serviceSlug; }
    public void setServiceSlug(String v) { this.serviceSlug = v; }
    public String getQualifications() { return qualifications; }
    public void setQualifications(String v) { this.qualifications = v; }
    public int getExperienceYears() { return experienceYears; }
    public void setExperienceYears(int v) { this.experienceYears = v; }
    public String getBio() { return bio; }
    public void setBio(String v) { this.bio = v; }
    public String getLanguages() { return languages; }
    public void setLanguages(String v) { this.languages = v; }
    public BigDecimal getConsultationFee() { return consultationFee; }
    public void setConsultationFee(BigDecimal v) { this.consultationFee = v; }
    public String getImagePath() { return imagePath; }
    public void setImagePath(String v) { this.imagePath = v; }
    public String getAvailableDays() { return availableDays; }
    public void setAvailableDays(String v) { this.availableDays = v; }
    public LocalTime getStartTime() { return startTime; }
    public void setStartTime(LocalTime v) { this.startTime = v; }
    public LocalTime getEndTime() { return endTime; }
    public void setEndTime(LocalTime v) { this.endTime = v; }
    public int getSlotMinutes() { return slotMinutes; }
    public void setSlotMinutes(int v) { this.slotMinutes = v; }
    public boolean isActive() { return active; }
    public void setActive(boolean v) { this.active = v; }
}
