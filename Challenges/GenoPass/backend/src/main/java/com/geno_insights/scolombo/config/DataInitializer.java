package com.geno_insights.scolombo.config;

import com.geno_insights.scolombo.guard.model.entity.Guard;
import com.geno_insights.scolombo.guard.repository.GuardRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Seeds the demo guard from {@code DEMO_GUARD_USERNAME} / {@code DEMO_GUARD_PIN}. Without both, it seeds
 * nothing: no credential lives in the code.
 */
@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);

    private final GuardRepository guardRepository;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
    private final String demoUsername;
    private final String demoPin;

    public DataInitializer(
            GuardRepository guardRepository,
            @Value("${demo.guard.username:}") String demoUsername,
            @Value("${demo.guard.pin:}") String demoPin) {
        this.guardRepository = guardRepository;
        this.demoUsername = demoUsername == null ? "" : demoUsername.trim();
        this.demoPin = demoPin == null ? "" : demoPin.trim();
    }

    @Override
    public void run(String... args) {
        if (demoUsername.isEmpty() || demoPin.isEmpty()) {
            return;
        }
        if (guardRepository.findByUserName(demoUsername).isEmpty()) {
            Guard demo = new Guard();
            demo.setUserName(demoUsername);
            demo.setHashedPin(encoder.encode(demoPin));
            guardRepository.save(demo);
            logger.info("Demo guard seeded: {}", demoUsername);
        }
    }
}
