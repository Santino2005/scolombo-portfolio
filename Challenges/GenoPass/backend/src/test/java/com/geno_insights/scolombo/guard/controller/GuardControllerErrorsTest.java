package com.geno_insights.scolombo.guard.controller;

import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.geno_insights.scolombo.config.GlobalExceptionHandler;
import com.geno_insights.scolombo.guard.service.GuardService;
import com.geno_insights.scolombo.guard.service.InvalidCredentialsException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

@ExtendWith(MockitoExtension.class)
class GuardControllerErrorsTest {

    private MockMvc mockMvc;

    @Mock
    private GuardService guardService;

    @InjectMocks
    private GuardController guardController;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(guardController)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    void login_InvalidCredentials_Returns401WithMessage() throws Exception {
        when(guardService.login("admin", "bad")).thenThrow(new InvalidCredentialsException());

        mockMvc.perform(post("/guard/login").param("username", "admin").param("pin", "bad"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value(InvalidCredentialsException.MESSAGE));
    }

    @Test
    void register_InvalidInput_Returns400WithMessage() throws Exception {
        doThrow(new IllegalArgumentException("Guard username already exists"))
                .when(guardService)
                .register("taken", "1234");

        mockMvc.perform(post("/guard/register").param("username", "taken").param("pin", "1234"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Guard username already exists"));
    }

    @Test
    void login_MissingParameter_Returns400() throws Exception {
        mockMvc.perform(post("/guard/login").param("username", "admin")).andExpect(status().isBadRequest());
    }
}
