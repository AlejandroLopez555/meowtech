package com.MeowTech.tienda_backend.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springdoc.core.customizers.OpenApiCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    private static final String SCHEME = "bearerAuth";

    @Bean
    public OpenAPI openAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("MeowTech API")
                        .version("1.0")
                        .description("""
                                API REST de la tienda en línea MeowTech.

                                - Las rutas públicas (catálogo, categorías y marcas) no requieren autenticación.
                                - Las rutas /api/admin/** requieren un token JWT: obtenlo en \
                                POST /api/auth/login y pégalo en el botón Authorize."""))
                .components(new io.swagger.v3.oas.models.Components()
                        .addSecuritySchemes(SCHEME, new SecurityScheme()
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")));
    }

    // Marca con candado solo las rutas de administración
    @Bean
    public OpenApiCustomizer adminSecurityCustomizer() {
        return openApi -> openApi.getPaths().forEach((path, item) -> {
            if (path.startsWith("/api/admin")) {
                item.readOperations().forEach(operation ->
                        operation.addSecurityItem(new SecurityRequirement().addList(SCHEME)));
            }
        });
    }
}