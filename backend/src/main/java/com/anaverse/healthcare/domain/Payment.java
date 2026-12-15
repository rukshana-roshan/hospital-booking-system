package com.anaverse.healthcare.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "payments")
public class Payment {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @OneToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "appointment_id")
    private Appointment appointment;
    @Column(name = "order_id", nullable = false, unique = true, length = 40)
    private String orderId;
    @Column(nullable = false, length = 20)
    private String provider;
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal amount;
    @Column(nullable = false, length = 3)
    private String currency;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20)
    private PaymentStatus status = PaymentStatus.PENDING;
    @Column(name = "provider_payment_id", length = 64)
    private String providerPaymentId;
    @Column(length = 20)
    private String method;
    @Column(name = "card_last4", length = 4)
    private String cardLast4;
    @Column(name = "status_message")
    private String statusMessage;
    @Column(name = "refund_required", nullable = false)
    private boolean refundRequired = false;
    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;
    @Column(name = "paid_at")
    private Instant paidAt;
    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    @PreUpdate
    void touch() { this.updatedAt = Instant.now(); }

    public Long getId() { return id; }
    public Appointment getAppointment() { return appointment; }
    public void setAppointment(Appointment v) { this.appointment = v; }
    public String getOrderId() { return orderId; }
    public void setOrderId(String v) { this.orderId = v; }
    public String getProvider() { return provider; }
    public void setProvider(String v) { this.provider = v; }
    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal v) { this.amount = v; }
    public String getCurrency() { return currency; }
    public void setCurrency(String v) { this.currency = v; }
    public PaymentStatus getStatus() { return status; }
    public void setStatus(PaymentStatus v) { this.status = v; }
    public String getProviderPaymentId() { return providerPaymentId; }
    public void setProviderPaymentId(String v) { this.providerPaymentId = v; }
    public String getMethod() { return method; }
    public void setMethod(String v) { this.method = v; }
    public String getCardLast4() { return cardLast4; }
    public void setCardLast4(String v) { this.cardLast4 = v; }
    public String getStatusMessage() { return statusMessage; }
    public void setStatusMessage(String v) { this.statusMessage = v; }
    public boolean isRefundRequired() { return refundRequired; }
    public void setRefundRequired(boolean v) { this.refundRequired = v; }
    public Instant getExpiresAt() { return expiresAt; }
    public void setExpiresAt(Instant v) { this.expiresAt = v; }
    public Instant getPaidAt() { return paidAt; }
    public void setPaidAt(Instant v) { this.paidAt = v; }
    public Instant getCreatedAt() { return createdAt; }
}
