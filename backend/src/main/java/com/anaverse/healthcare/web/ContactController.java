package com.anaverse.healthcare.web;

import com.anaverse.healthcare.domain.ContactMessage;
import com.anaverse.healthcare.dto.Dtos.ContactRequest;
import com.anaverse.healthcare.repository.ContactMessageRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/contact")
public class ContactController {
    private final ContactMessageRepository messages;

    public ContactController(ContactMessageRepository messages) { this.messages = messages; }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> send(@Valid @RequestBody ContactRequest r) {
        ContactMessage m = new ContactMessage();
        m.setFullName(r.fullName().trim());
        m.setEmail(r.email().trim());
        m.setPhone(r.phone() == null ? null : r.phone().trim());
        m.setSubject(r.subject().trim());
        m.setMessage(r.message().trim());
        messages.save(m);
        return Map.of("id", m.getId(), "message", "Thank you. Our team will respond within one working day.");
    }
}
