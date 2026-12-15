package com.anaverse.healthcare.security;

import com.anaverse.healthcare.config.AppProperties;
import com.anaverse.healthcare.repository.UserRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Arrays;
import java.util.List;

/** Reads the HTTP-only JWT cookie and populates the security context. */
@Component
public class JwtCookieFilter extends OncePerRequestFilter {
    private final JwtService jwt;
    private final UserRepository users;
    private final String cookieName;

    public JwtCookieFilter(JwtService jwt, UserRepository users, AppProperties props) {
        this.jwt = jwt;
        this.users = users;
        this.cookieName = props.cookie().name();
    }

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        Cookie[] cookies = req.getCookies();
        if (cookies != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            Arrays.stream(cookies).filter(c -> cookieName.equals(c.getName())).findFirst()
                    .flatMap(c -> jwt.verify(c.getValue()))
                    .flatMap(users::findById)
                    .filter(u -> u.isEnabled())
                    .ifPresent(u -> {
                        AuthUser principal = new AuthUser(u.getId(), u.getEmail(), u.getRole());
                        var auth = new UsernamePasswordAuthenticationToken(principal, null,
                                List.of(new SimpleGrantedAuthority("ROLE_" + u.getRole().name())));
                        SecurityContextHolder.getContext().setAuthentication(auth);
                    });
        }
        chain.doFilter(req, res);
    }
}
