package com.anaverse.healthcare.service;

import com.anaverse.healthcare.domain.*;
import com.anaverse.healthcare.dto.Dtos.CreateAppointmentRequest;
import com.anaverse.healthcare.repository.AppointmentRepository;
import com.anaverse.healthcare.repository.DoctorRepository;
import com.anaverse.healthcare.repository.UserRepository;
import com.anaverse.healthcare.security.AuthUser;
import com.anaverse.healthcare.web.ApiException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.List;
import java.util.Optional;

@Service
public class AppointmentService {
    private static final String ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private final SecureRandom random = new SecureRandom();

    private final AppointmentRepository appointments;
    private final DoctorRepository doctors;
    private final UserRepository users;
    private final DoctorService doctorService;
    private final PaymentService paymentService;

    public AppointmentService(AppointmentRepository appointments, DoctorRepository doctors,
                              UserRepository users, DoctorService doctorService, PaymentService paymentService) {
        this.paymentService = paymentService;
        this.appointments = appointments;
        this.doctors = doctors;
        this.users = users;
        this.doctorService = doctorService;
    }

    /** Double booking is also blocked in MySQL by the uk_active_slot unique index (see V1 migration). */
    @Transactional
    public Appointment create(CreateAppointmentRequest r, Optional<AuthUser> current) {
        Doctor d = doctors.findById(r.doctorId()).filter(Doctor::isActive)
                .orElseThrow(() -> ApiException.notFound("Doctor"));
        if (appointments.countActiveInSlot(d.getId(), r.date(), r.time()) > 0) {
            throw ApiException.conflict("Sorry, that time has just been booked. Please choose another slot.");
        }
        if (!doctorService.isValidSlot(d, r.date(), r.time())) {
            throw ApiException.badRequest("The selected time is not available for this doctor.");
        }
        Appointment a = new Appointment();
        a.setReference(newReference());
        a.setDoctor(d);
        current.flatMap(u -> users.findById(u.id())).ifPresent(a::setPatient);
        a.setPatientName(r.patientName().trim());
        a.setPatientEmail(r.patientEmail().trim().toLowerCase());
        a.setPatientPhone(r.patientPhone().trim());
        a.setDate(r.date());
        a.setTime(r.time());
        a.setReason(r.reason() == null ? null : r.reason().trim());
        // The slot is held while the patient pays; it is confirmed only after a successful payment.
        a.setStatus(AppointmentStatus.PENDING_PAYMENT);
        try {
            Appointment saved = appointments.saveAndFlush(a);
            paymentService.openFor(saved);
            return saved;
        } catch (org.springframework.dao.DataIntegrityViolationException e) {
            throw ApiException.conflict("Sorry, that time has just been booked. Please choose another slot.");
        }
    }

    @Transactional(readOnly = true)
    public List<Appointment> forPatient(Long userId) { return appointments.findForPatient(userId); }

    @Transactional(readOnly = true)
    public List<Appointment> forDoctorUser(Long userId) {
        Doctor d = doctors.findByUserId(userId).orElseThrow(() -> ApiException.notFound("Doctor profile"));
        return appointments.findForDoctorFrom(d.getId(), java.time.LocalDate.now(DoctorService.ZONE).minusDays(30));
    }

    @Transactional(readOnly = true)
    public List<Appointment> all() { return appointments.findAllWithDoctor(); }

    @Transactional
    public Appointment cancelByPatient(Long id, AuthUser user) {
        Appointment a = appointments.findById(id).orElseThrow(() -> ApiException.notFound("Appointment"));
        if (a.getPatient() == null || !a.getPatient().getId().equals(user.id())) throw ApiException.forbidden();
        if (a.getStatus() == AppointmentStatus.COMPLETED || a.getStatus() == AppointmentStatus.CANCELLED) {
            throw ApiException.badRequest("This appointment can no longer be cancelled.");
        }
        a.setStatus(AppointmentStatus.CANCELLED);
        paymentService.onAppointmentCancelled(a);
        a.getDoctor().getFullName(); // initialise for response mapping
        return a;
    }

    @Transactional
    public Appointment updateStatus(Long id, AppointmentStatus status, AuthUser user) {
        Appointment a = appointments.findById(id).orElseThrow(() -> ApiException.notFound("Appointment"));
        if (user.role() == Role.DOCTOR) {
            Doctor d = doctors.findByUserId(user.id()).orElseThrow(ApiException::forbidden);
            if (!a.getDoctor().getId().equals(d.getId())) throw ApiException.forbidden();
        } else if (user.role() != Role.ADMIN && user.role() != Role.RECEPTIONIST) {
            throw ApiException.forbidden();
        }
        a.setStatus(status);
        if (status == AppointmentStatus.CANCELLED) paymentService.onAppointmentCancelled(a);
        a.getDoctor().getFullName();
        return a;
    }

    private String newReference() {
        for (int attempt = 0; attempt < 10; attempt++) {
            StringBuilder sb = new StringBuilder("AV-");
            for (int i = 0; i < 6; i++) sb.append(ALPHABET.charAt(random.nextInt(ALPHABET.length())));
            String ref = sb.toString();
            if (!appointments.existsByReference(ref)) return ref;
        }
        throw new IllegalStateException("Could not generate a unique reference");
    }
}
