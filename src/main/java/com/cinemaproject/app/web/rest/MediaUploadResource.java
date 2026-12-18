package com.cinemaproject.app.web.rest;

import java.io.IOException;
import java.net.URI;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import software.amazon.awssdk.auth.credentials.DefaultCredentialsProvider;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.http.apache.ApacheHttpClient;
import software.amazon.awssdk.http.apache.ProxyConfiguration;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

/** Upload film posters to S3. Only administrators may invoke this endpoint. */
@RestController
@RequestMapping("/api/media")
public class MediaUploadResource {

    private static final int MAX_BYTES = 5 * 1024 * 1024;

    private final String bucket;
    private final String region;
    private final String proxyUrl;

    public MediaUploadResource(
        @Value("${ECOM_S3_BUCKET:ecomnanatasha}") String bucket,
        @Value("${ECOM_S3_REGION:eu-north-1}") String region,
        @Value("${ECOM_S3_PROXY_URL:}") String proxyUrl
    ) {
        this.bucket = bucket;
        this.region = region;
        this.proxyUrl = proxyUrl;
    }

    @PostMapping(value = "/upload-image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<Map<String, String>> uploadImage(@RequestParam("file") MultipartFile file) {
        if (file.isEmpty() || file.getSize() > MAX_BYTES) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Image must be between 1 byte and 5 MB");
        }

        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unable to read uploaded file", e);
        }

        // Validate image signatures rather than trusting filenames or browser-supplied MIME types.
        String extension;
        String mime;
        if (isJpeg(bytes)) {
            extension = "jpg";
            mime = "image/jpeg";
        } else if (isPng(bytes)) {
            extension = "png";
            mime = "image/png";
        } else if (isWebp(bytes)) {
            extension = "webp";
            mime = "image/webp";
        } else {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only JPG, PNG and WebP images are allowed");
        }

        String key = "images/" + UUID.randomUUID() + "." + extension;
        S3Client client = newS3Client();
        try {
            client.putObject(
                PutObjectRequest.builder()
                    .bucket(bucket)
                    .key(key)
                    .contentType(mime)
                    .contentLength((long) bytes.length)
                    .build(),
                RequestBody.fromBytes(bytes)
            );
        } catch (Exception e) {
            // Do not expose AWS credentials or internal infrastructure details to the browser.
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "S3 upload failed; check server logs and AWS permissions", e);
        } finally {
            client.close();
        }

        // This URL assumes the images/ prefix is already readable by your site visitors.
        String url = "https://" + bucket + ".s3." + region + ".amazonaws.com/" + key;
        return ResponseEntity.ok(Map.of("url", url));
    }

    private S3Client newS3Client() {
        var builder = S3Client.builder().region(Region.of(region)).credentialsProvider(DefaultCredentialsProvider.create());
        if (!proxyUrl.isBlank()) {
            builder.httpClientBuilder(
                ApacheHttpClient.builder().proxyConfiguration(ProxyConfiguration.builder().endpoint(URI.create(proxyUrl)).build())
            );
        }
        return builder.build();
    }

    private boolean isJpeg(byte[] b) {
        return b.length >= 3 && (b[0] & 255) == 0xff && (b[1] & 255) == 0xd8 && (b[2] & 255) == 0xff;
    }

    private boolean isPng(byte[] b) {
        int[] signature = { 137, 80, 78, 71, 13, 10, 26, 10 };
        if (b.length < signature.length) return false;
        for (int i = 0; i < signature.length; i++) {
            if ((b[i] & 255) != signature[i]) return false;
        }
        return true;
    }

    private boolean isWebp(byte[] b) {
        return (
            b.length >= 12 &&
            b[0] == 'R' &&
            b[1] == 'I' &&
            b[2] == 'F' &&
            b[3] == 'F' &&
            b[8] == 'W' &&
            b[9] == 'E' &&
            b[10] == 'B' &&
            b[11] == 'P'
        );
    }
}
