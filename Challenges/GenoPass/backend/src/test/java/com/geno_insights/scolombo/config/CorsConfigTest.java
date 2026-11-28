package com.geno_insights.scolombo.config;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;

class CorsConfigTest {

    /** Exposes what the config registered (CorsRegistry keeps it protected). */
    private static final class ReadableRegistry extends CorsRegistry {
        Map<String, CorsConfiguration> read() {
            return getCorsConfigurations();
        }
    }

    private CorsConfiguration registeredFor(String origins) {
        ReadableRegistry registry = new ReadableRegistry();
        new CorsConfig(origins).addCorsMappings(registry);
        return registry.read().get("/**");
    }

    @Test
    void allowsOnlyTheConfiguredOrigins() {
        CorsConfiguration cors = registeredFor("https://genopasspro.vercel.app, http://localhost:5173");

        assertEquals("https://genopasspro.vercel.app", cors.checkOrigin("https://genopasspro.vercel.app"));
        assertEquals("http://localhost:5173", cors.checkOrigin("http://localhost:5173"));
        assertNull(cors.checkOrigin("https://evil.example"));
    }

    @Test
    void ignoresBlankEntries() {
        CorsConfiguration cors = registeredFor(" , https://genopasspro.vercel.app ,");

        assertEquals(1, cors.getAllowedOrigins().size());
        assertTrue(cors.getAllowedMethods().contains("POST"));
    }
}
