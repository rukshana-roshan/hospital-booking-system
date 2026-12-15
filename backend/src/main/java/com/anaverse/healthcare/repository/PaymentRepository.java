package com.anaverse.healthcare.repository;

import com.anaverse.healthcare.domain.Payment;
import com.anaverse.healthcare.domain.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    Optional<Payment> findByOrderId(String orderId);

    @Query("select p from Payment p join fetch p.appointment a join fetch a.doctor where a.reference = :reference")
    Optional<Payment> findByAppointmentReference(@Param("reference") String reference);

    @Query("select p from Payment p where p.appointment.id = :appointmentId")
    Optional<Payment> findByAppointmentId(@Param("appointmentId") Long appointmentId);

    @Query("select p from Payment p join fetch p.appointment where p.appointment.id in :ids")
    List<Payment> findByAppointmentIds(@Param("ids") Collection<Long> ids);

    @Query("select p from Payment p join fetch p.appointment a where p.status in :open and p.expiresAt < :now and a.status = com.anaverse.healthcare.domain.AppointmentStatus.PENDING_PAYMENT")
    List<Payment> findExpiredHolds(@Param("open") Collection<PaymentStatus> open, @Param("now") Instant now);
}
