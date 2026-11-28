package com.geno_insights.scolombo.guard.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.geno_insights.scolombo.guard.model.entity.Guard;
import com.geno_insights.scolombo.guard.repository.GuardRepository;
import java.lang.reflect.Field;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

@ExtendWith(MockitoExtension.class)
class GuardServiceTest {

    @Mock
    private GuardRepository guardRepository;

    @InjectMocks
    private GuardService guardService;

    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
    private Guard testGuard;

    @BeforeEach
    void setUp() throws Exception {
        testGuard = new Guard();
        testGuard.setUserName("guardAdmin");
        testGuard.setHashedPin(encoder.encode("1234"));

        Field idField = Guard.class.getDeclaredField("id");
        idField.setAccessible(true);
        idField.set(testGuard, UUID.randomUUID());
    }

    @Test
    void login_Success() {
        when(guardRepository.findByUserName("guardAdmin")).thenReturn(Optional.of(testGuard));

        String result = guardService.login("guardAdmin", "1234");
        assertEquals("Login successful", result);
        verify(guardRepository).findByUserName("guardAdmin");
    }

    @Test
    void login_InvalidPin_ThrowsException() {
        when(guardRepository.findByUserName("guardAdmin")).thenReturn(Optional.of(testGuard));

        InvalidCredentialsException exception =
                assertThrows(InvalidCredentialsException.class, () -> guardService.login("guardAdmin", "wrongPin"));
        assertEquals(InvalidCredentialsException.MESSAGE, exception.getMessage());
    }

    @Test
    void login_GuardNotFound_ThrowsException() {
        when(guardRepository.findByUserName("unknown")).thenReturn(Optional.empty());

        InvalidCredentialsException exception =
                assertThrows(InvalidCredentialsException.class, () -> guardService.login("unknown", "1234"));
        assertEquals(InvalidCredentialsException.MESSAGE, exception.getMessage());
    }

    @Test
    void register_Success() {
        when(guardRepository.findByUserName("newGuard")).thenReturn(Optional.empty());
        when(guardRepository.save(any(Guard.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Guard created = guardService.register("newGuard", "9999");
        assertNotNull(created);
        assertEquals("newGuard", created.getUserName());
        assertTrue(encoder.matches("9999", created.getHashedPin()));
        verify(guardRepository).save(any(Guard.class));
    }

    @Test
    void register_EmptyUsername_ThrowsException() {
        IllegalArgumentException exception =
                assertThrows(IllegalArgumentException.class, () -> guardService.register("", "1234"));
        assertEquals("Username cannot be empty", exception.getMessage());
    }

    @Test
    void register_EmptyPin_ThrowsException() {
        IllegalArgumentException exception =
                assertThrows(IllegalArgumentException.class, () -> guardService.register("newGuard", "  "));
        assertEquals("PIN cannot be empty", exception.getMessage());
    }

    @Test
    void register_AlreadyExists_ThrowsException() {
        when(guardRepository.findByUserName("guardAdmin")).thenReturn(Optional.of(testGuard));

        IllegalArgumentException exception =
                assertThrows(IllegalArgumentException.class, () -> guardService.register("guardAdmin", "1234"));
        assertEquals("Guard username already exists", exception.getMessage());
    }
}
