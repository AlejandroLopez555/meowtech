package com.MeowTech.tienda_backend.service;

import com.MeowTech.tienda_backend.exception.BadRequestException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Map;
import java.util.UUID;

@Slf4j
@Service
public class FileStorageService {

    private static final Map<String, String> EXTENSIONS = Map.of(
            "image/jpeg", "jpg",
            "image/png", "png",
            "image/webp", "webp"
    );

    private final Path rootDir;

    public FileStorageService(@Value("${app.upload.dir}") String uploadDir) {
        this.rootDir = Paths.get(uploadDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(rootDir.resolve("products"));
        } catch (IOException e) {
            throw new UncheckedIOException("No se pudo crear la carpeta de imágenes", e);
        }
    }

    public Path getRootDir() {
        return rootDir;
    }

    // Comprueba tipo y contenido real del archivo, sin guardarlo todavía
    public void validate(MultipartFile file) {
        if (file.isEmpty()) {
            throw new BadRequestException("Hay un archivo vacío");
        }
        String extension = EXTENSIONS.get(file.getContentType());
        if (extension == null) {
            throw new BadRequestException("Formato no permitido. Usa JPG, PNG o WEBP");
        }
        if (!hasValidSignature(file, extension)) {
            throw new BadRequestException("El archivo no es una imagen válida");
        }
    }

    // Guarda el archivo y devuelve la ruta pública, ej. /uploads/products/ab12...jpg
    public String store(MultipartFile file) {
        String extension = EXTENSIONS.get(file.getContentType());
        String filename = UUID.randomUUID() + "." + extension;
        Path target = rootDir.resolve("products").resolve(filename);

        try (InputStream in = file.getInputStream()) {
            Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new UncheckedIOException("No se pudo guardar la imagen", e);
        }
        return "/uploads/products/" + filename;
    }

    public void delete(String url) {
        // Las URLs externas (como las del seeder) no son archivos nuestros
        if (url == null || !url.startsWith("/uploads/")) {
            return;
        }
        Path file = rootDir.resolve(url.substring("/uploads/".length())).normalize();
        if (!file.startsWith(rootDir)) {
            return;
        }
        try {
            Files.deleteIfExists(file);
        } catch (IOException e) {
            log.warn("No se pudo borrar el archivo {}", file, e);
        }
    }

    // El Content-Type lo manda el cliente y se puede falsear; los primeros bytes no
    private boolean hasValidSignature(MultipartFile file, String extension) {
        try (InputStream in = file.getInputStream()) {
            byte[] h = in.readNBytes(12);
            return switch (extension) {
                case "jpg" -> h.length >= 3
                        && (h[0] & 0xFF) == 0xFF && (h[1] & 0xFF) == 0xD8 && (h[2] & 0xFF) == 0xFF;
                case "png" -> h.length >= 4
                        && (h[0] & 0xFF) == 0x89 && h[1] == 'P' && h[2] == 'N' && h[3] == 'G';
                case "webp" -> h.length >= 12
                        && h[0] == 'R' && h[1] == 'I' && h[2] == 'F' && h[3] == 'F'
                        && h[8] == 'W' && h[9] == 'E' && h[10] == 'B' && h[11] == 'P';
                default -> false;
            };
        } catch (IOException e) {
            return false;
        }
    }
}