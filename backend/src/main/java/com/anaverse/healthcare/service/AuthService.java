package com.anaverse.healthcare.service;

import com.anaverse.healthcare.domain.Role;
import com.anaverse.healthcare.domain.User;
import com.anaverse.healthcare.dto.Dtos.*;
import com.anaverse.healthcare.repository.UserRepository;
import com.anaverse.healthcare.web.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
public class AuthService {
    private final UserRepository users;
    private final PasswordEncoder encoder;

    public AuthService(UserRepository users, PasswordEncoder encoder) {
        this.users = users;
        this.encoder = encoder;
    }

    @Transactional
    public User register(RegisterRequest r) {
        String email = r.email().trim().toLowerCase(Locale.ROOT);
        if (users.existsByEmailIgnoreCase(email)) {
            throw ApiException.conflict("An account with this email already exists.");
        }
        User u = new User();
        u.setFullName(r.fullName().trim());
        u.setEmail(email);
        u.setPhone(r.phone().trim());
        u.setPasswordHash(encoder.encode(r.password()));
        u.setRole(Role.PATIENT); // public registration can only create patients
        return users.save(u);
    }

    public User login(LoginRequest r) {
        User u = users.findByEmailIgnoreCase(r.email().trim())
                .filter(User::isEnabled)
                .filter(x -> encoder.matches(r.password(), x.getPasswordHash()))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Incorrect email or password."));
        return u;
    }
}
