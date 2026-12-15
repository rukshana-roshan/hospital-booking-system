package com.anaverse.healthcare.web;

import com.anaverse.healthcare.domain.User;
import com.anaverse.healthcare.dto.Dtos.*;
import com.anaverse.healthcare.repository.UserRepository;
import com.anaverse.healthcare.security.AuthCookies;
import com.anaverse.healthcare.security.CurrentUser;
import com.anaverse.healthcare.security.JwtService;
import com.anaverse.healthcare.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService auth;
    private final JwtService jwt;
    private final AuthCookies cookies;
    private final UserRepository users;

    public AuthController(AuthService auth, JwtService jwt, AuthCookies cookies, UserRepository users) {
        this.auth = auth;
        this.jwt = jwt;
        this.cookies = cookies;
        this.users = users;
    }

    @PostMapping("/register")
    public ResponseEntity<UserResponse> register(@Valid @RequestBody RegisterRequest req) {
        User u = auth.register(req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.SET_COOKIE, cookies.issue(jwt.issue(u)).toString())
                .body(UserResponse.of(u));
    }

    @PostMapping("/login")
    public ResponseEntity<UserResponse> login(@Valid @RequestBody LoginRequest req) {
        User u = auth.login(req);
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookies.issue(jwt.issue(u)).toString())
                .body(UserResponse.of(u));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout() {
        return ResponseEntity.noContent().header(HttpHeaders.SET_COOKIE, cookies.clear().toString()).build();
    }

    /** Returns 204 (no body) for visitors so the frontend can check the session without an error. */
    @GetMapping("/me")
    public ResponseEntity<UserResponse> me() {
        return CurrentUser.get().flatMap(a -> users.findById(a.id()))
                .map(u -> ResponseEntity.ok(UserResponse.of(u)))
                .orElseGet(() -> ResponseEntity.noContent().build());
    }
}
