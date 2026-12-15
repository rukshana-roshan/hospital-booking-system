-- One online payment per appointment. Card details are never stored: the card is
-- entered on the payment gateway's own page (PayHere), we only keep the result.
CREATE TABLE payments (
  id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
  appointment_id      BIGINT        NOT NULL,
  order_id            VARCHAR(40)   NOT NULL,
  provider            VARCHAR(20)   NOT NULL,
  amount              DECIMAL(10,2) NOT NULL,
  currency            CHAR(3)       NOT NULL,
  status              VARCHAR(20)   NOT NULL,
  provider_payment_id VARCHAR(64),
  method              VARCHAR(20),
  card_last4          CHAR(4),
  status_message      VARCHAR(255),
  refund_required     BIT(1)        NOT NULL DEFAULT 0,
  expires_at          DATETIME(6)   NOT NULL,
  paid_at             DATETIME(6),
  created_at          DATETIME(6)   NOT NULL,
  updated_at          DATETIME(6)   NOT NULL,
  CONSTRAINT uk_payments_appointment UNIQUE (appointment_id),
  CONSTRAINT uk_payments_order UNIQUE (order_id),
  CONSTRAINT fk_payment_appointment FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE CASCADE,
  INDEX idx_payments_status_expiry (status, expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
