package com.anaverse.healthcare.web;

import com.anaverse.healthcare.dto.Dtos.*;
import com.anaverse.healthcare.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {
    private final PaymentService payments;

    public PaymentController(PaymentService payments) { this.payments = payments; }

    @GetMapping("/status/{reference}")
    public PaymentSummary status(@PathVariable String reference) {
        return payments.summary(reference);
    }

    @GetMapping("/receipt/{reference}")
    public ReceiptResponse receipt(@PathVariable String reference, @RequestParam(required = false) String email) {
        return payments.receipt(reference, email, com.anaverse.healthcare.security.CurrentUser.get());
    }

    @PostMapping("/checkout")
    public CheckoutResponse checkout(@Valid @RequestBody CheckoutRequest req) {
        return payments.checkout(req.reference());
    }

    /** PayHere server-to-server notification (application/x-www-form-urlencoded). */
    @PostMapping(value = "/payhere/notify", consumes = MediaType.APPLICATION_FORM_URLENCODED_VALUE)
    public ResponseEntity<Void> payHereNotify(@RequestParam Map<String, String> params) {
        payments.handlePayHereNotify(params);
        return ResponseEntity.ok().build();
    }

    /** Development mode only (PAYMENT_PROVIDER=test). Returns 403 when PayHere is configured. */
    @PostMapping("/test/complete")
    public PaymentSummary completeTest(@Valid @RequestBody TestPaymentRequest req) {
        return payments.completeTest(req.reference(), req.success(), req.cardLast4());
    }
}
