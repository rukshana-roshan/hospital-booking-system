package com.anaverse.healthcare.web;

import com.anaverse.healthcare.dto.Dtos.DoctorResponse;
import com.anaverse.healthcare.dto.Dtos.SlotResponse;
import com.anaverse.healthcare.service.DoctorService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/doctors")
public class DoctorController {
    private final DoctorService doctors;

    public DoctorController(DoctorService doctors) { this.doctors = doctors; }

    @GetMapping
    public List<DoctorResponse> list() {
        return doctors.list().stream().map(DoctorResponse::of).toList();
    }

    @GetMapping("/{slug}")
    public DoctorResponse get(@PathVariable String slug) {
        return DoctorResponse.of(doctors.bySlug(slug));
    }

    @GetMapping("/{slug}/slots")
    public List<SlotResponse> slots(@PathVariable String slug,
                                    @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return doctors.slots(doctors.bySlug(slug), date);
    }
}
