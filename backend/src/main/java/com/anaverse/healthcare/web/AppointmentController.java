package com.anaverse.healthcare.web;

import com.anaverse.healthcare.dto.Dtos.*;
import com.anaverse.healthcare.security.AuthUser;
import com.anaverse.healthcare.security.CurrentUser;
import com.anaverse.healthcare.domain.Appointment;
import com.anaverse.healthcare.domain.Payment;
import com.anaverse.healthcare.service.AppointmentService;
import com.anaverse.healthcare.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class AppointmentController {
    private final AppointmentService appointments;
    private final PaymentService payments;

    public AppointmentController(AppointmentService appointments, PaymentService payments) {
        this.appointments = appointments;
        this.payments = payments;
    }

    private List<AppointmentResponse> withPayments(List<Appointment> list) {
        Map<Long, Payment> pay = payments.forAppointments(list);
        return list.stream().map(a -> AppointmentResponse.of(a, pay.get(a.getId()))).toList();
    }

    /** Guests may book; signed-in patients get the booking linked to their account. */
    @PostMapping("/appointments")
    @ResponseStatus(HttpStatus.CREATED)
    public AppointmentResponse create(@Valid @RequestBody CreateAppointmentRequest req) {
        Appointment a = appointments.create(req, CurrentUser.get());
        return withPayments(List.of(a)).get(0);
    }

    @GetMapping("/appointments/me")
    public List<AppointmentResponse> mine(@AuthenticationPrincipal AuthUser user) {
        return withPayments(appointments.forPatient(user.id()));
    }

    @PatchMapping("/appointments/{id}/cancel")
    public AppointmentResponse cancel(@PathVariable Long id, @AuthenticationPrincipal AuthUser user) {
        return AppointmentResponse.of(appointments.cancelByPatient(id, user));
    }

    @GetMapping("/doctor/appointments")
    public List<AppointmentResponse> doctorSchedule(@AuthenticationPrincipal AuthUser user) {
        return withPayments(appointments.forDoctorUser(user.id()));
    }

    @PatchMapping("/doctor/appointments/{id}/status")
    public AppointmentResponse doctorUpdate(@PathVariable Long id, @Valid @RequestBody UpdateStatusRequest req,
                                            @AuthenticationPrincipal AuthUser user) {
        return AppointmentResponse.of(appointments.updateStatus(id, req.status(), user));
    }
}
