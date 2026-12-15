CREATE TABLE users (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  full_name     VARCHAR(120) NOT NULL,
  email         VARCHAR(160) NOT NULL,
  phone         VARCHAR(30),
  password_hash VARCHAR(100) NOT NULL,
  role          VARCHAR(20)  NOT NULL,
  enabled       BIT(1)       NOT NULL DEFAULT 1,
  created_at    DATETIME(6)  NOT NULL,
  CONSTRAINT uk_users_email UNIQUE (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE doctors (
  id               BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id          BIGINT,
  slug             VARCHAR(120) NOT NULL,
  full_name        VARCHAR(120) NOT NULL,
  specialty        VARCHAR(80)  NOT NULL,
  service_slug     VARCHAR(80)  NOT NULL,
  qualifications   VARCHAR(255) NOT NULL,
  experience_years INT          NOT NULL,
  bio              TEXT,
  languages        VARCHAR(120),
  consultation_fee DECIMAL(10,2) NOT NULL,
  image_path       VARCHAR(255),
  available_days   VARCHAR(80)  NOT NULL,
  start_time       TIME         NOT NULL,
  end_time         TIME         NOT NULL,
  slot_minutes     INT          NOT NULL DEFAULT 20,
  active           BIT(1)       NOT NULL DEFAULT 1,
  CONSTRAINT uk_doctors_slug UNIQUE (slug),
  CONSTRAINT fk_doctors_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE appointments (
  id               BIGINT AUTO_INCREMENT PRIMARY KEY,
  reference        VARCHAR(20)  NOT NULL,
  doctor_id        BIGINT       NOT NULL,
  patient_id       BIGINT,
  patient_name     VARCHAR(120) NOT NULL,
  patient_email    VARCHAR(160) NOT NULL,
  patient_phone    VARCHAR(30)  NOT NULL,
  appointment_date DATE         NOT NULL,
  appointment_time TIME         NOT NULL,
  reason           VARCHAR(500),
  status           VARCHAR(20)  NOT NULL,
  created_at       DATETIME(6)  NOT NULL,
  -- 1 while the booking holds the slot, NULL once cancelled (NULLs never clash in a UNIQUE index)
  active_slot      TINYINT AS (CASE WHEN status <> 'CANCELLED' THEN 1 ELSE NULL END) STORED,
  CONSTRAINT uk_active_slot UNIQUE (doctor_id, appointment_date, appointment_time, active_slot),
  CONSTRAINT uk_appointments_reference UNIQUE (reference),
  CONSTRAINT fk_appt_doctor  FOREIGN KEY (doctor_id)  REFERENCES doctors(id),
  CONSTRAINT fk_appt_patient FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_appt_doctor_date (doctor_id, appointment_date),
  INDEX idx_appt_patient (patient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE contact_messages (
  id         BIGINT AUTO_INCREMENT PRIMARY KEY,
  full_name  VARCHAR(120) NOT NULL,
  email      VARCHAR(160) NOT NULL,
  phone      VARCHAR(30),
  subject    VARCHAR(160) NOT NULL,
  message    TEXT         NOT NULL,
  handled    BIT(1)       NOT NULL DEFAULT 0,
  created_at DATETIME(6)  NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
