package com.anaverse.healthcare.web;

import com.anaverse.healthcare.domain.AppointmentStatus;
import com.anaverse.healthcare.domain.Role;
import com.anaverse.healthcare.domain.User;
import com.anaverse.healthcare.dto.Dtos.*;
import com.anaverse.healthcare.repository.AppointmentRepository;
import com.anaverse.healthcare.repository.ContactMessageRepository;
import com.anaverse.healthcare.repository.DoctorRepository;
import com.anaverse.healthcare.repository.UserRepository;
import com.anaverse.healthcare.security.AuthUser;
import com.anaverse.healthcare.service.AppointmentService;
import com.anaverse.healthcare.service.DoctorService;
import com.anaverse.healthcare.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final UserRepository users;
    private final DoctorRepository doctors;
    private final AppointmentRepository appointmentRepo;
    private final ContactMessageRepository messages;
    private final AppointmentService appointments;
    private final PaymentService payments;

    public AdminController(UserRepository users, DoctorRepository doctors, AppointmentRepository appointmentRepo,
                           ContactMessageRepository messages, AppointmentService appointments, PaymentService payments) {
        this.payments = payments;
        this.users = users;
        this.doctors = doctors;
        this.appointmentRepo = appointmentRepo;
        this.messages = messages;
        this.appointments = appointments;
    }

    @GetMapping("/stats")
    public AdminStats stats() {
        return new AdminStats(
                users.countByRole(Role.PATIENT),
                doctors.count(),
                appointmentRepo.countByDate(LocalDate.now(DoctorService.ZONE)),
                appointmentRepo.countByStatus(AppointmentStatus.PENDING),
                appointmentRepo.countByStatus(AppointmentStatus.CONFIRMED),
                appointmentRepo.countByStatus(AppointmentStatus.COMPLETED),
                appointmentRepo.countByStatus(AppointmentStatus.CANCELLED),
                messages.countByHandledFalse());
    }

    @GetMapping("/appointments")
    public List<AppointmentResponse> appointments() {
        var list = appointments.all();
        var pay = payments.forAppointments(list);
        return list.stream().map(a -> AppointmentResponse.of(a, pay.get(a.getId()))).toList();
    }

    @PatchMapping("/appointments/{id}/status")
    public AppointmentResponse updateStatus(@PathVariable Long id, @Valid @RequestBody UpdateStatusRequest req,
                                            @AuthenticationPrincipal AuthUser user) {
        return AppointmentResponse.of(appointments.updateStatus(id, req.status(), user));
    }

    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public List<UserResponse> users() {
        return users.findAllByOrderByCreatedAtDesc().stream().map(UserResponse::of).toList();
    }

    @PatchMapping("/users/{id}/role")
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public UserResponse updateRole(@PathVariable Long id, @Valid @RequestBody UpdateRoleRequest req,
                                   @AuthenticationPrincipal AuthUser me) {
        if (id.equals(me.id())) throw ApiException.badRequest("You cannot change your own role.");
        User u = users.findById(id).orElseThrow(() -> ApiException.notFound("User"));
        u.setRole(req.role());
        return UserResponse.of(u);
    }

    @GetMapping("/messages")
    public List<ContactResponse> messages() {
        return messages.findAllByOrderByCreatedAtDesc().stream().map(ContactResponse::of).toList();
    }

    @PatchMapping("/messages/{id}/handled")
    @Transactional
    public ContactResponse markHandled(@PathVariable Long id) {
        var m = messages.findById(id).orElseThrow(() -> ApiException.notFound("Message"));
        m.setHandled(true);
        return ContactResponse.of(m);
    }
}
