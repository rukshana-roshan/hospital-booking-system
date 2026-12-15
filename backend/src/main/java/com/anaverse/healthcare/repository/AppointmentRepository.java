package com.anaverse.healthcare.repository;

import com.anaverse.healthcare.domain.Appointment;
import com.anaverse.healthcare.domain.AppointmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    @Query("select a.time from Appointment a where a.doctor.id = :doctorId and a.date = :date and a.status <> com.anaverse.healthcare.domain.AppointmentStatus.CANCELLED")
    List<LocalTime> findBookedTimes(@Param("doctorId") Long doctorId, @Param("date") LocalDate date);

    @Query("select count(a) from Appointment a where a.doctor.id = :doctorId and a.date = :date and a.time = :time and a.status <> com.anaverse.healthcare.domain.AppointmentStatus.CANCELLED")
    long countActiveInSlot(@Param("doctorId") Long doctorId, @Param("date") LocalDate date, @Param("time") LocalTime time);

    @Query("select a from Appointment a join fetch a.doctor where a.patient.id = :patientId order by a.date desc, a.time desc")
    List<Appointment> findForPatient(@Param("patientId") Long patientId);

    @Query("select a from Appointment a join fetch a.doctor where a.doctor.id = :doctorId and a.date >= :from order by a.date asc, a.time asc")
    List<Appointment> findForDoctorFrom(@Param("doctorId") Long doctorId, @Param("from") LocalDate from);

    @Query("select a from Appointment a join fetch a.doctor order by a.date desc, a.time desc")
    List<Appointment> findAllWithDoctor();

    boolean existsByReference(String reference);
    long countByStatus(AppointmentStatus status);
    long countByDate(LocalDate date);
}
