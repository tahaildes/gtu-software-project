package com.campuslink.backend.config;

import com.campuslink.backend.utils.response.RestResponse;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeIn;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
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
@SecurityScheme(
        name = "BearerAuth",
        type = SecuritySchemeType.HTTP,
        bearerFormat = "JWT",
        scheme = "bearer",
        in = SecuritySchemeIn.HEADER
)
public class OpenApiConfig {

    @Bean
    public OpenAPI campusLinkOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("CampusLink Backend API")
                        .description("Gebze Teknik Üniversitesi CampusLink Platformu için REST API dokümantasyonu")
                        .summary("Kullanmak için Authentication bölümünden JWT token alıp response içindeki \"Token\" kısmını kopyalayıp sağ üstteki authorize butonuna basıp açılan ekrana yapıştırınız")
                        .version("v1.0.0")
                        .contact(new Contact()
                                .name("CampusLink Backend Team")
                                .email("t.ildes2023@gtu.edu.tr")
                                .url("https://github.com/tahaildes/gtu-software-project"))
                        .license(new License().name("MIT License")));
    }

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

    @Bean
    public OpenApiCustomizer loginSchemaCustomizer() {
        return openApi -> {
            if (openApi.getComponents() == null) return;
            var schemas = openApi.getComponents().getSchemas();
            if (schemas == null) return;

            Schema<?> loginData = new Schema<>()
                    .addProperty("accessToken", new Schema<String>())
                    .addProperty("tokenType", new Schema<String>())
                    .addProperty("userId", new Schema<Integer>())
                    .addProperty("email", new Schema<String>())
                    .addProperty("fullName", new Schema<String>())
                    .addProperty("role", new Schema<String>());

            schemas.put("LoginData", loginData);

            Schema<?> loginResponseSchema = new Schema<>()
                    .addProperty("success", new Schema<Boolean>())
                    .addProperty("message", new Schema<String>())
                    .addProperty("data", new Schema<>().$ref("#/components/schemas/LoginData"));

            schemas.put("LoginResponse", loginResponseSchema);
        };
    }

    @Bean
    public OpenApiCustomizer loginEndpointCustomizer() {
        return openApi -> {
            if (openApi.getPaths() == null) return;

            var loginPath = openApi.getPaths().get("/api/auth/login");
            if (loginPath != null && loginPath.getPost() != null) {
                var postOp = loginPath.getPost();
                ApiResponses responses = postOp.getResponses();
                responses.addApiResponse("200", new ApiResponse()
                        .description("Login successful")
                        .content(new Content().addMediaType("application/json",
                                new MediaType().schema(
                                        new Schema<RestResponse<?>>().$ref("#/components/schemas/LoginResponse")
                                ))));
            }
        };
    }

    @Bean
    public OpenApiCustomizer autoAuthorizeCustomizer() {
        return openApi -> openApi.getPaths().values().forEach(pathItem ->
                pathItem.readOperations().forEach(operation ->
                        operation.addSecurityItem(
                                new io.swagger.v3.oas.models.security.SecurityRequirement().addList("BearerAuth")
                        )
                ));
    }

    private ApiResponse createResponse(String message) {
        return new ApiResponse()
                .description(message)
                .content(new Content().addMediaType(
                        "application/json",
                        new MediaType().schema(new Schema<RestResponse<?>>()
                                .$ref("#/components/schemas/RestResponse"))
                ));
    }
}
