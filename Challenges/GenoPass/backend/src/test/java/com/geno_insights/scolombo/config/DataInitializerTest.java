package com.geno_insights.scolombo.config;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.geno_insights.scolombo.guard.model.entity.Guard;
import com.geno_insights.scolombo.guard.repository.GuardRepository;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

@ExtendWith(MockitoExtension.class)
class DataInitializerTest {

    @Mock
    private GuardRepository guardRepository;

    @Test
    void run_WithDemoCredentialsAndNoGuard_SeedsTheConfiguredGuard() {
        DataInitializer initializer = new DataInitializer(guardRepository, "demo", "4321");
        when(guardRepository.findByUserName("demo")).thenReturn(Optional.empty());

        initializer.run();

        ArgumentCaptor<Guard> saved = ArgumentCaptor.forClass(Guard.class);
        verify(guardRepository).save(saved.capture());
        assertEquals("demo", saved.getValue().getUserName());
        assertTrue(new BCryptPasswordEncoder().matches("4321", saved.getValue().getHashedPin()));
    }

    @Test
    void run_WhenDemoGuardAlreadyExists_DoesNotSeed() {
        DataInitializer initializer = new DataInitializer(guardRepository, "demo", "4321");
        when(guardRepository.findByUserName("demo")).thenReturn(Optional.of(new Guard()));

        initializer.run();

        verify(guardRepository, never()).save(any(Guard.class));
    }

    @Test
    void run_WithoutDemoCredentials_SeedsNothing() {
        new DataInitializer(guardRepository, "", "").run();
        new DataInitializer(guardRepository, "demo", " ").run();

        verifyNoInteractions(guardRepository);
    }
}
