package com.anaverse.healthcare.service;

import com.anaverse.healthcare.domain.Doctor;
import com.anaverse.healthcare.dto.Dtos.SlotResponse;
import com.anaverse.healthcare.repository.AppointmentRepository;
import com.anaverse.healthcare.repository.DoctorRepository;
import com.anaverse.healthcare.web.ApiException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.*;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class DoctorService {
    public static final ZoneId ZONE = ZoneId.of("Asia/Colombo");
    public static final int MAX_DAYS_AHEAD = 60;

    private final DoctorRepository doctors;
    private final AppointmentRepository appointments;

    public DoctorService(DoctorRepository doctors, AppointmentRepository appointments) {
        this.doctors = doctors;
        this.appointments = appointments;
    }

    @Transactional(readOnly = true)
    public List<Doctor> list() { return doctors.findByActiveTrueOrderByFullNameAsc(); }

    @Transactional(readOnly = true)
    public Doctor bySlug(String slug) {
        return doctors.findBySlugAndActiveTrue(slug).orElseThrow(() -> ApiException.notFound("Doctor"));
    }

    /** Every slot for the doctor's session on that date, flagged as available or taken. */
    @Transactional(readOnly = true)
    public List<SlotResponse> slots(Doctor d, LocalDate date) {
        LocalDate today = LocalDate.now(ZONE);
        if (date.isBefore(today) || date.isAfter(today.plusDays(MAX_DAYS_AHEAD))) return List.of();
        if (!d.availableDaySet().contains(date.getDayOfWeek())) return List.of();

        Set<LocalTime> booked = new HashSet<>(appointments.findBookedTimes(d.getId(), date));
        LocalTime nowPlusBuffer = LocalTime.now(ZONE).plusMinutes(30);
        List<SlotResponse> out = new ArrayList<>();
        for (LocalTime t = d.getStartTime(); !t.plusMinutes(d.getSlotMinutes()).isAfter(d.getEndTime());
             t = t.plusMinutes(d.getSlotMinutes())) {
            boolean past = date.equals(today) && t.isBefore(nowPlusBuffer);
            out.add(new SlotResponse(t, !past && !booked.contains(t)));
            if (t.plusMinutes(d.getSlotMinutes()).isBefore(t)) break; // midnight wrap guard
        }
        return out;
    }

    public boolean isValidSlot(Doctor d, LocalDate date, LocalTime time) {
        return slots(d, date).stream().anyMatch(s -> s.time().equals(time) && s.available());
    }
}
