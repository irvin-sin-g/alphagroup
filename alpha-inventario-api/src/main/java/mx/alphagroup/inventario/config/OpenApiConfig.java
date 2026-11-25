package mx.alphagroup.inventario.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    OpenAPI openAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("ALPHA GROUP - API de Inventario")
                        .version("0.1.0")
                        .description("Módulo de inventario: productos, categorías, movimientos (entradas y salidas), alertas y reportes."))
                .addSecurityItem(new SecurityRequirement().addList("centralSession"))
                .components(new Components().addSecuritySchemes("centralSession",
                        new SecurityScheme().type(SecurityScheme.Type.APIKEY)
                                .in(SecurityScheme.In.HEADER).name("Cookie")));
    }
}
