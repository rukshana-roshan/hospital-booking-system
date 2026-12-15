package com.anaverse.healthcare.security;

import com.anaverse.healthcare.domain.Role;

/** Principal stored in the SecurityContext. */
public record AuthUser(Long id, String email, Role role) {}
