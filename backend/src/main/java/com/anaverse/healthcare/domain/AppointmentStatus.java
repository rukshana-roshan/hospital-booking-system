package com.anaverse.healthcare.domain;

/** PENDING_PAYMENT: slot is held until the online payment succeeds or the hold expires. */
public enum AppointmentStatus { PENDING_PAYMENT, PENDING, CONFIRMED, COMPLETED, CANCELLED }
