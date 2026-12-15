package com.anaverse.healthcare.service;

import com.anaverse.healthcare.config.AppProperties;
import com.anaverse.healthcare.domain.*;
import com.anaverse.healthcare.dto.Dtos.CheckoutResponse;
import com.anaverse.healthcare.dto.Dtos.PaymentSummary;
import com.anaverse.healthcare.repository.PaymentRepository;
import com.anaverse.healthcare.web.ApiException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Online payment flow:
 * booking created (PENDING_PAYMENT, slot held) → patient pays on PayHere's secure page →
 * PayHere calls notify_url → signature checked → appointment CONFIRMED.
 * Card numbers never reach this server.
 */
@Service
public class PaymentService {
    private static final Logger log = LoggerFactory.getLogger(PaymentService.class);

    private final PaymentRepository payments;
    private final AppProperties.Payment cfg;

    public PaymentService(PaymentRepository payments, AppProperties props) {
        this.payments = payments;
        this.cfg = props.payment();
        if (!cfg.isTestMode() && (blank(cfg.merchantId()) || blank(cfg.merchantSecret()))) {
            throw new IllegalStateException("PAYMENT_PROVIDER=payhere needs PAYHERE_MERCHANT_ID and PAYHERE_MERCHANT_SECRET");
        }
        log.info("Payments: {} mode{}", cfg.isTestMode() ? "TEST (no real money)" : "PayHere",
                cfg.isTestMode() ? "" : (cfg.sandbox() ? " (sandbox)" : " (LIVE)"));
    }

    /** Called inside the booking transaction. */
    public Payment openFor(Appointment a) {
        Payment p = new Payment();
        p.setAppointment(a);
        p.setOrderId(a.getReference());
        p.setProvider(cfg.isTestMode() ? "test" : "payhere");
        p.setAmount(a.getDoctor().getConsultationFee());
        p.setCurrency(cfg.currency());
        p.setExpiresAt(Instant.now().plus(Duration.ofMinutes(cfg.holdMinutes())));
        return payments.save(p);
    }

    @Transactional(readOnly = true)
    public PaymentSummary summary(String reference) {
        Payment p = byReference(reference);
        Appointment a = p.getAppointment();
        return new PaymentSummary(a.getReference(), a.getStatus(), p.getStatus(), p.getAmount(), p.getCurrency(),
                p.getExpiresAt(), a.getDoctor().getFullName(), a.getDoctor().getSpecialty(), a.getDate(), a.getTime(),
                cfg.isTestMode(), p.getCardLast4());
    }

    @Transactional
    public CheckoutResponse checkout(String reference) {
        Payment p = byReference(reference);
        Appointment a = p.getAppointment();
        if (p.getStatus() == PaymentStatus.PAID) throw ApiException.badRequest("This appointment is already paid.");
        if (a.getStatus() != AppointmentStatus.PENDING_PAYMENT || Instant.now().isAfter(p.getExpiresAt())) {
            throw ApiException.badRequest("The time reserved for payment has ended. Please book again.");
        }
        p.setStatus(PaymentStatus.PENDING); // allow retry after a failed or cancelled attempt

        if (cfg.isTestMode()) return new CheckoutResponse("test", null, Map.of());

        String amount = PayHereSigner.formatAmount(p.getAmount());
        String base = cfg.publicUrl().replaceAll("/+$", "");
        String[] names = splitName(a.getPatientName());
        Map<String, String> f = new LinkedHashMap<>();
        f.put("merchant_id", cfg.merchantId());
        f.put("return_url", base + "/payment/result?ref=" + a.getReference());
        f.put("cancel_url", base + "/pay/" + a.getReference() + "?cancelled=1");
        f.put("notify_url", base + "/api/payments/payhere/notify");
        f.put("order_id", p.getOrderId());
        f.put("items", "Consultation - " + a.getDoctor().getFullName());
        f.put("currency", p.getCurrency());
        f.put("amount", amount);
        f.put("first_name", names[0]);
        f.put("last_name", names[1]);
        f.put("email", a.getPatientEmail());
        f.put("phone", a.getPatientPhone());
        f.put("address", "N/A");
        f.put("city", "Colombo");
        f.put("country", "Sri Lanka");
        f.put("custom_1", a.getReference());
        f.put("hash", PayHereSigner.checkoutHash(cfg.merchantId(), p.getOrderId(), amount, p.getCurrency(), cfg.merchantSecret()));
        return new CheckoutResponse("payhere", cfg.checkoutUrl(), f);
    }

    /** Server-to-server callback from PayHere. Only a valid signature can change a payment. */
    @Transactional
    public void handlePayHereNotify(Map<String, String> n) {
        if (cfg.isTestMode()) throw ApiException.forbidden();
        String orderId = n.getOrDefault("order_id", "");
        String expected = PayHereSigner.notifySignature(n.getOrDefault("merchant_id", ""), orderId,
                n.getOrDefault("payhere_amount", ""), n.getOrDefault("payhere_currency", ""),
                n.getOrDefault("status_code", ""), cfg.merchantSecret());
        if (!cfg.merchantId().equals(n.get("merchant_id")) || !PayHereSigner.safeEquals(expected, n.get("md5sig"))) {
            log.warn("Rejected PayHere notification with invalid signature for order {}", orderId);
            throw ApiException.badRequest("Invalid signature");
        }
        Payment p = payments.findByOrderId(orderId).orElseThrow(() -> ApiException.notFound("Payment"));
        BigDecimal paidAmount = new BigDecimal(n.get("payhere_amount"));
        if (paidAmount.compareTo(p.getAmount()) != 0 || !p.getCurrency().equals(n.get("payhere_currency"))) {
            log.warn("Amount mismatch for order {}: got {} {}", orderId, paidAmount, n.get("payhere_currency"));
            throw ApiException.badRequest("Amount mismatch");
        }
        p.setProviderPaymentId(n.get("payment_id"));
        p.setMethod(n.get("method"));
        p.setStatusMessage(truncate(n.get("status_message"), 255));
        String cardNo = n.get("card_no");
        if (cardNo != null && cardNo.length() >= 4) p.setCardLast4(cardNo.substring(cardNo.length() - 4));

        switch (n.getOrDefault("status_code", "")) {
            case "2" -> markPaid(p);
            case "0" -> p.setStatus(PaymentStatus.PENDING);
            case "-1" -> { if (p.getStatus() != PaymentStatus.PAID) p.setStatus(PaymentStatus.CANCELLED); }
            case "-2" -> { if (p.getStatus() != PaymentStatus.PAID) p.setStatus(PaymentStatus.FAILED); }
            case "-3" -> { p.setStatus(PaymentStatus.CHARGEDBACK); p.getAppointment().setStatus(AppointmentStatus.CANCELLED); }
            default -> log.warn("Unknown PayHere status {} for order {}", n.get("status_code"), orderId);
        }
    }

    /**
     * Receipt for a paid booking. Visible to staff, to the signed-in patient who booked,
     * or to anyone who knows both the reference and the email used for the booking.
     * Anything else gets "not found", so receipts cannot be discovered by guessing.
     */
    @Transactional(readOnly = true)
    public com.anaverse.healthcare.dto.Dtos.ReceiptResponse receipt(String reference, String email,
                                                                  java.util.Optional<com.anaverse.healthcare.security.AuthUser> user) {
        Payment p = byReference(reference);
        Appointment a = p.getAppointment();
        boolean staff = user.map(u -> u.role() == Role.ADMIN || u.role() == Role.RECEPTIONIST).orElse(false);
        boolean owner = user.isPresent() && a.getPatient() != null && a.getPatient().getId().equals(user.get().id());
        boolean emailMatch = email != null && !email.isBlank() && a.getPatientEmail().equalsIgnoreCase(email.trim());
        if (!(staff || owner || emailMatch) || p.getStatus() != PaymentStatus.PAID) throw ApiException.notFound("Receipt");
        return new com.anaverse.healthcare.dto.Dtos.ReceiptResponse(
                "RCPT-" + a.getReference().replace("AV-", ""), a.getReference(), p.getPaidAt(), a.getPatientName(),
                a.getPatientEmail(), a.getPatientPhone(), a.getDoctor().getFullName(), a.getDoctor().getSpecialty(),
                a.getDate(), a.getTime(), "Specialist consultation - " + a.getDoctor().getSpecialty(),
                p.getAmount(), p.getCurrency(), p.getMethod(), p.getCardLast4(), p.getProviderPaymentId(),
                "test".equals(p.getProvider()), p.isRefundRequired());
    }

    /** Development mode only: simulates the gateway's answer. Never available when PayHere is configured. */
    @Transactional
    public PaymentSummary completeTest(String reference, boolean success, String cardLast4) {
        if (!cfg.isTestMode()) throw ApiException.forbidden();
        Payment p = byReference(reference);
        if (p.getAppointment().getStatus() != AppointmentStatus.PENDING_PAYMENT) {
            throw ApiException.badRequest("This appointment is not waiting for payment.");
        }
        p.setMethod("TEST");
        p.setCardLast4(cardLast4);
        if (success) markPaid(p);
        else { p.setStatus(PaymentStatus.FAILED); p.setStatusMessage("Test payment declined"); }
        return summary(reference);
    }

    private void markPaid(Payment p) {
        Appointment a = p.getAppointment();
        p.setStatus(PaymentStatus.PAID);
        p.setPaidAt(Instant.now());
        if (a.getStatus() == AppointmentStatus.PENDING_PAYMENT) {
            a.setStatus(AppointmentStatus.CONFIRMED);
        } else if (a.getStatus() == AppointmentStatus.CANCELLED) {
            // Paid after the hold expired and the slot was released: staff must refund or rebook.
            p.setRefundRequired(true);
            log.warn("Payment received for cancelled appointment {} - refund required", a.getReference());
        }
    }

    /** Called when a patient cancels: a paid booking needs a refund by staff. */
    public void onAppointmentCancelled(Appointment a) {
        payments.findByAppointmentId(a.getId()).ifPresent(p -> {
            if (p.getStatus() == PaymentStatus.PAID) p.setRefundRequired(true);
            else if (p.getStatus() == PaymentStatus.PENDING) p.setStatus(PaymentStatus.CANCELLED);
        });
    }

    /** Releases slots whose payment window has passed. */
    @Scheduled(fixedDelay = 60_000, initialDelay = 30_000)
    @Transactional
    public void releaseExpiredHolds() {
        List<Payment> expired = payments.findExpiredHolds(
                List.of(PaymentStatus.PENDING, PaymentStatus.FAILED, PaymentStatus.CANCELLED), Instant.now());
        for (Payment p : expired) {
            p.setStatus(PaymentStatus.EXPIRED);
            p.getAppointment().setStatus(AppointmentStatus.CANCELLED);
        }
        if (!expired.isEmpty()) log.info("Released {} unpaid appointment slot(s)", expired.size());
    }

    @Transactional(readOnly = true)
    public Map<Long, Payment> forAppointments(List<Appointment> list) {
        if (list.isEmpty()) return Map.of();
        Map<Long, Payment> out = new java.util.HashMap<>();
        payments.findByAppointmentIds(list.stream().map(Appointment::getId).toList())
                .forEach(p -> out.put(p.getAppointment().getId(), p));
        return out;
    }

    private Payment byReference(String reference) {
        return payments.findByAppointmentReference(reference.trim().toUpperCase())
                .orElseThrow(() -> ApiException.notFound("Booking"));
    }

    private static String[] splitName(String full) {
        String t = full.trim();
        int i = t.lastIndexOf(' ');
        return i > 0 ? new String[]{t.substring(0, i), t.substring(i + 1)} : new String[]{t, "-"};
    }

    private static boolean blank(String s) { return s == null || s.isBlank(); }
    private static String truncate(String s, int n) { return s == null ? null : s.length() > n ? s.substring(0, n) : s; }
}
