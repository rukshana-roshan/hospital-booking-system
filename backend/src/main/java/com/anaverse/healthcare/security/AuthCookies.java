package com.anaverse.healthcare.security;

import com.anaverse.healthcare.config.AppProperties;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

import java.time.Duration;

@Component
public class AuthCookies {
    private final AppProperties props;
    private final JwtService jwt;

    public AuthCookies(AppProperties props, JwtService jwt) {
        this.props = props;
        this.jwt = jwt;
    }

    public ResponseCookie issue(String token) {
        return base(token).maxAge(jwt.ttl()).build();
    }

    public ResponseCookie clear() {
        return base("").maxAge(Duration.ZERO).build();
    }

    private ResponseCookie.ResponseCookieBuilder base(String value) {
        // HttpOnly: not readable by JavaScript. SameSite=Strict: not sent on cross-site requests (CSRF defence).
        return ResponseCookie.from(props.cookie().name(), value)
                .httpOnly(true)
                .secure(props.cookie().secure())
                .sameSite("Strict")
                .path("/");
    }
}
