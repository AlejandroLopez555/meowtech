package com.MeowTech.tienda_backend.util;

import java.text.Normalizer;
import java.util.Locale;

public final class SlugUtils {

    private SlugUtils() {
    }

    public static String toSlug(String input) {
        String normalized = Normalizer.normalize(input, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "");           // quita tildes: "gráficas" -> "graficas"
        return normalized.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")        // todo lo raro pasa a guion
                .replaceAll("(^-|-$)", "");           // sin guiones al inicio o al final
    }
}