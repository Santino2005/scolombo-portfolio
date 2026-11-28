package com.geno_insights.scolombo.storage;

import java.io.IOException;
import java.util.Objects;
import java.util.UUID;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.multipart.MultipartFile;

@Service
public class SupabaseStorageService {

    private final RestClient restClient;
    private final String supabaseUrl;
    private final String serviceKey;
    private final String bucket;

    @Autowired
    public SupabaseStorageService(
            ObjectProvider<RestClient.Builder> restClientBuilders,
            @Value("${supabase.url}") String supabaseUrl,
            @Value("${supabase.service-key}") String serviceKey,
            @Value("${supabase.bucket}") String bucket) {
        this(restClientBuilders.getIfAvailable(RestClient::builder), supabaseUrl, serviceKey, bucket);
    }

    SupabaseStorageService(RestClient.Builder restClientBuilder, String supabaseUrl, String serviceKey, String bucket) {
        this.restClient = restClientBuilder.build();
        this.supabaseUrl = supabaseUrl;
        this.serviceKey = serviceKey;
        this.bucket = bucket;
    }

    public String uploadVisitorPhoto(MultipartFile photo) {
        validatePhoto(photo);

        String fileName = UUID.randomUUID() + "-" + photo.getOriginalFilename();
        String path = "visitors/" + fileName;
        String uploadUrl = supabaseUrl + "/storage/v1/object/" + bucket + "/" + path;

        try {
            restClient
                    .post()
                    .uri(uploadUrl)
                    .headers(headers -> {
                        headers.set("apikey", serviceKey);
                        // Legacy service_role keys are JWTs and also go as a bearer token; the new sb_secret_ keys
                        // are not JWTs and Supabase rejects them on the Authorization header.
                        if (serviceKey.startsWith("eyJ")) {
                            headers.setBearerAuth(serviceKey);
                        }
                    })
                    .contentType(MediaType.parseMediaType(Objects.requireNonNull(photo.getContentType())))
                    .body(photo.getBytes())
                    .retrieve()
                    .toBodilessEntity();

            return supabaseUrl + "/storage/v1/object/public/" + bucket + "/" + path;

        } catch (IOException exception) {
            throw new RuntimeException("Could not upload visitor photo", exception);
        }
    }

    private void validatePhoto(MultipartFile photo) {
        if (photo == null || photo.isEmpty()) {
            throw new RuntimeException("Photo is required");
        }

        if (photo.getContentType() == null || !photo.getContentType().startsWith("image/")) {
            throw new RuntimeException("File must be an image");
        }
    }
}
