package com.geno_insights.scolombo.storage;

import static org.hamcrest.Matchers.startsWith;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.headerDoesNotExist;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import java.io.IOException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import org.springframework.web.multipart.MultipartFile;

class SupabaseStorageServiceUploadTest {

    private MockRestServiceServer server;
    private SupabaseStorageService storage;

    @BeforeEach
    void setUp() {
        RestClient.Builder builder = RestClient.builder();
        server = MockRestServiceServer.bindTo(builder).build();
        storage = new SupabaseStorageService(
                builder, "https://project.supabase.co", "eyJlegacy.service.role", "visitors");
    }

    @Test
    void uploadVisitorPhoto_PostsToTheBucketAndReturnsThePublicUrl() {
        server.expect(requestTo(startsWith("https://project.supabase.co/storage/v1/object/visitors/visitors/")))
                .andExpect(method(HttpMethod.POST))
                .andExpect(header("apikey", "eyJlegacy.service.role"))
                .andExpect(header("Authorization", "Bearer eyJlegacy.service.role"))
                .andRespond(withSuccess());

        MockMultipartFile photo =
                new MockMultipartFile("photo", "face.jpg", MediaType.IMAGE_JPEG_VALUE, new byte[] {1, 2, 3});
        String url = storage.uploadVisitorPhoto(photo);

        assertTrue(url.startsWith("https://project.supabase.co/storage/v1/object/public/visitors/visitors/"));
        assertTrue(url.endsWith("-face.jpg"));
        server.verify();
    }

    @Test
    void uploadVisitorPhoto_WithANewSecretKey_SendsItOnlyAsApikey() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer newKeyServer =
                MockRestServiceServer.bindTo(builder).build();
        SupabaseStorageService newKeyStorage =
                new SupabaseStorageService(builder, "https://project.supabase.co", "sb_secret_abc123", "visitors");
        newKeyServer
                .expect(requestTo(startsWith("https://project.supabase.co/storage/v1/object/visitors/visitors/")))
                .andExpect(header("apikey", "sb_secret_abc123"))
                .andExpect(headerDoesNotExist("Authorization"))
                .andRespond(withSuccess());

        newKeyStorage.uploadVisitorPhoto(
                new MockMultipartFile("photo", "face.png", MediaType.IMAGE_PNG_VALUE, new byte[] {1}));

        newKeyServer.verify();
    }

    @Test
    void uploadVisitorPhoto_WhenTheFileCannotBeRead_Fails() throws IOException {
        MultipartFile broken = mock(MultipartFile.class);
        when(broken.isEmpty()).thenReturn(false);
        when(broken.getContentType()).thenReturn("image/png");
        when(broken.getOriginalFilename()).thenReturn("face.png");
        when(broken.getBytes()).thenThrow(new IOException("disk"));

        RuntimeException ex = assertThrows(RuntimeException.class, () -> storage.uploadVisitorPhoto(broken));
        assertEquals("Could not upload visitor photo", ex.getMessage());
    }
}
