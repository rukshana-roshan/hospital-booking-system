package com.anaverse.healthcare.repository;

import com.anaverse.healthcare.domain.Doctor;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface DoctorRepository extends JpaRepository<Doctor, Long> {
    List<Doctor> findByActiveTrueOrderByFullNameAsc();
    Optional<Doctor> findBySlugAndActiveTrue(String slug);
    Optional<Doctor> findByUserId(Long userId);
}
