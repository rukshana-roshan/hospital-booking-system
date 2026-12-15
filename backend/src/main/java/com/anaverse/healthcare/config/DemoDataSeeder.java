package com.anaverse.healthcare.config;

import com.anaverse.healthcare.domain.*;
import com.anaverse.healthcare.repository.DoctorRepository;
import com.anaverse.healthcare.repository.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.io.InputStream;
import java.math.BigDecimal;
import java.time.LocalTime;

/**
 * Creates the first admin account (always, if no admin exists) and, when app.seed.demo-data=true,
 * fictional demonstration doctors plus demo staff/patient logins. Runs only on an empty table.
 */
@Component
public class DemoDataSeeder implements ApplicationRunner {
    private static final Logger log = LoggerFactory.getLogger(DemoDataSeeder.class);
    public static final String DEMO_PASSWORD = "Demo@12345";

    private final AppProperties props;
    private final UserRepository users;
    private final DoctorRepository doctors;
    private final PasswordEncoder encoder;
    private final ObjectMapper mapper;

    public DemoDataSeeder(AppProperties props, UserRepository users, DoctorRepository doctors,
                          PasswordEncoder encoder, ObjectMapper mapper) {
        this.props = props;
        this.users = users;
        this.doctors = doctors;
        this.encoder = encoder;
        this.mapper = mapper;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) throws Exception {
        if (users.countByRole(Role.ADMIN) == 0) {
            createUser("Hospital Administrator", props.seed().adminEmail(), "+94 11 000 0000",
                    props.seed().adminPassword(), Role.ADMIN);
            log.warn("Created initial admin account {} - change this password after first login.", props.seed().adminEmail());
        }
        if (!props.seed().demoData() || doctors.count() > 0) return;

        try (InputStream in = new ClassPathResource("seed/doctors.json").getInputStream()) {
            JsonNode list = mapper.readTree(in);
            boolean first = true;
            for (JsonNode n : list) {
                Doctor d = new Doctor();
                d.setSlug(n.get("slug").asText());
                d.setFullName(n.get("fullName").asText());
                d.setSpecialty(n.get("specialty").asText());
                d.setServiceSlug(n.get("serviceSlug").asText());
                d.setQualifications(n.get("qualifications").asText());
                d.setExperienceYears(n.get("experienceYears").asInt());
                d.setBio(n.get("bio").asText());
                d.setLanguages(n.get("languages").asText());
                d.setConsultationFee(new BigDecimal(n.get("consultationFee").asText()));
                d.setImagePath(n.get("imagePath").asText());
                d.setAvailableDays(n.get("availableDays").asText());
                d.setStartTime(LocalTime.parse(n.get("startTime").asText()));
                d.setEndTime(LocalTime.parse(n.get("endTime").asText()));
                d.setSlotMinutes(n.get("slotMinutes").asInt());
                if (first) {
                    // One demo doctor login so the Doctor Dashboard can be tried out.
                    d.setUser(createUser(d.getFullName(), "doctor@anaverse.lk", "+94 77 000 0001", DEMO_PASSWORD, Role.DOCTOR));
                    first = false;
                }
                doctors.save(d);
            }
        }
        createUser("Front Desk (Demo)", "reception@anaverse.lk", "+94 77 000 0002", DEMO_PASSWORD, Role.RECEPTIONIST);
        createUser("Demo Patient", "patient@anaverse.lk", "+94 77 000 0003", DEMO_PASSWORD, Role.PATIENT);
        log.warn("Demo data seeded. Demo logins use password {} - set SEED_DEMO_DATA=false and remove them before going live.", DEMO_PASSWORD);
    }

    private User createUser(String name, String email, String phone, String password, Role role) {
        return users.findByEmailIgnoreCase(email).orElseGet(() -> {
            User u = new User();
            u.setFullName(name);
            u.setEmail(email.toLowerCase());
            u.setPhone(phone);
            u.setPasswordHash(encoder.encode(password));
            u.setRole(role);
            return users.save(u);
        });
    }
}
