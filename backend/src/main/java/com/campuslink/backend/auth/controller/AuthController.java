package com.campuslink.backend.auth.controller;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.campuslink.backend.auth.dto.request.LoginRequestDTO;
import com.campuslink.backend.auth.dto.response.LoginResponseDTO;
import com.campuslink.backend.auth.service.AuthService;
import com.campuslink.backend.user.service.UserService;
import com.campuslink.backend.utils.response.RestResponse;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Authentication API", description = "User login & authentication operations")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final UserService userService;

    // =======================
    // LOGIN ENDPOINT
    // =======================
    @Operation(
            summary = "User login",
            description = "Validates user credentials and returns a JWT access token.",
            requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
                    description = "Login credentials",
                    required = true,
                    content = @Content(
                            schema = @Schema(implementation = LoginRequestDTO.class),
                            examples = {
                                @ExampleObject(
                                        name = "Login Example",
                                        value = """
                                                    {
                                                      "email": "example@gtu.edu.tr",
                                                      "password": "123456"
                                                    }
                                                    """
                                )
                            }
                    )
            )
    )
    @PostMapping("/login")
    public RestResponse<LoginResponseDTO> login(@Valid @RequestBody LoginRequestDTO dto) {
        return authService.login(dto);
    }

    @PostMapping("/refresh")
    public RestResponse<LoginResponseDTO> refreshToken(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new com.campuslink.backend.exception.BusinessException("Authorization header missing", org.springframework.http.HttpStatus.UNAUTHORIZED);
        }
        String token = authHeader.substring(7);

        if (!authService.validateToken(token)) {
            throw new com.campuslink.backend.exception.BusinessException("Invalid or expired token", org.springframework.http.HttpStatus.UNAUTHORIZED);
        }

        Long userId = authService.getUserIdFromToken(token);
        var user = userService.findByIdInternal(userId);

        String newToken = authService.generateTokenForUser(user);

        LoginResponseDTO response = new LoginResponseDTO(
                newToken,
                "Bearer",
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                user.getRole().name()
        );

        return com.campuslink.backend.utils.response.RestResponse.success(response, "Token refreshed.");
    }

}
