package com.geno_insights.scolombo.storage;

import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.client.RestClient;

class SupabaseStorageServiceTest {

    private SupabaseStorageService storageService;

    @BeforeEach
    void setUp() {
        storageService =
                new SupabaseStorageService(RestClient.builder(), "https://mock.supabase.co", "test-key", "visitors");
    }

    @Test
    void uploadVisitorPhoto_NullPhoto_ThrowsException() {
        RuntimeException ex = assertThrows(RuntimeException.class, () -> storageService.uploadVisitorPhoto(null));
        assertEquals("Photo is required", ex.getMessage());
    }

    @Test
    void uploadVisitorPhoto_EmptyPhoto_ThrowsException() {
        MockMultipartFile empty = new MockMultipartFile("photo", "test.jpg", "image/jpeg", new byte[0]);
        RuntimeException ex = assertThrows(RuntimeException.class, () -> storageService.uploadVisitorPhoto(empty));
        assertEquals("Photo is required", ex.getMessage());
    }

    @Test
    void uploadVisitorPhoto_NonImageContentType_ThrowsException() {
        MockMultipartFile textFile = new MockMultipartFile("photo", "test.txt", "text/plain", "hello".getBytes());
        RuntimeException ex = assertThrows(RuntimeException.class, () -> storageService.uploadVisitorPhoto(textFile));
        assertEquals("File must be an image", ex.getMessage());
    }
}
