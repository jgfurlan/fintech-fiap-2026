package br.com.fiap.fintech.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("FIAP Fintech API - Grand Finale")
                        .version("1.0.0")
                        .description("API RESTful completa para Gestão Financeira Pessoal (Fintech) desenvolvida para a avaliação Grand Finale da Fase 7 (Integration) - FIAP ADS 1TDSOA (Grupo 46).")
                        .contact(new Contact()
                                .name("João Gabriel de Oliveira Furlan - Grupo 46"))
                        .license(new License()
                                .name("Apache 2.0")
                                .url("https://www.apache.org/licenses/LICENSE-2.0.html")));
    }
}
