package com.campuslink.backend.config;

import com.campuslink.backend.utils.response.RestResponse;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.media.Content;
import io.swagger.v3.oas.models.media.MediaType;
import io.swagger.v3.oas.models.media.Schema;
import io.swagger.v3.oas.models.responses.ApiResponse;
import io.swagger.v3.oas.models.responses.ApiResponses;
import org.springdoc.core.customizers.OpenApiCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI campusLinkOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("CampusLink Backend API")
                        .description("Gebze Teknik Üniversitesi CampusLink Platformu için REST API dokümantasyonu")
                        .version("v1.0.0")
                        .contact(new Contact()
                                .name("CampusLink Backend Team")
                                .email("t.ildes2023@gtu.edu.tr")
                                .url("https://github.com/tahaildes/gtu-software-project"))
                        .license(new License().name("MIT License")));
    }

    /**
     * Tüm endpoint'lere global response tanımlarını uygular.
     */
    @Bean
    public OpenApiCustomizer globalResponsesCustomizer() {
        return openApi -> openApi.getPaths().values().forEach(pathItem ->
                pathItem.readOperations().forEach(operation -> {
                    ApiResponses responses = operation.getResponses();

                    responses.addApiResponse("200", createResponse("İşlem başarıyla tamamlandı"));
                    responses.addApiResponse("400", createResponse("Geçersiz istek verisi"));
                    responses.addApiResponse("401", createResponse("Kimlik doğrulaması gerekiyor"));
                    responses.addApiResponse("403", createResponse("Erişim yetkiniz bulunmuyor"));
                    responses.addApiResponse("422", createResponse("İş kuralı ihlali veya validasyon hatası"));
                    responses.addApiResponse("500", createResponse("Sunucu hatası"));
                })
        );
    }

    private ApiResponse createResponse(String message) {
        return new ApiResponse()
                .description(message)
                .content(new Content().addMediaType("application/json",
                        new MediaType().schema(new Schema<RestResponse<?>>()
                                .$ref("#/components/schemas/RestResponse"))));
    }
}
