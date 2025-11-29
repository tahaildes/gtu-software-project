package com.campuslink.backend.user.controller;

import com.campuslink.backend.user.dto.request.UserCreateRequestDTO;
import com.campuslink.backend.user.dto.request.UserUpdateRequestDTO;
import com.campuslink.backend.user.service.UserService;
import com.campuslink.backend.utils.response.RestResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/users")
@Tag(name = "User API", description = "Kullanıcı yönetimi işlemleri")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    // CREATE -------------------------------------------------------
    @Operation(summary = "Create new user", description = "Creates a new user with GTU email verification.")
    @PostMapping("/create")
    public RestResponse<Void> createUser(@Valid @RequestBody UserCreateRequestDTO dto) {
        return userService.create(dto);
    }

    // UPDATE -------------------------------------------------------
    @Operation(
            summary = "Update user",
            description = "Updates a user’s profile information such as name, department, phone number and about section."
    )
    @PostMapping("/update")
    public RestResponse<Void> update(@Valid @RequestBody UserUpdateRequestDTO dto) {
        return userService.update(dto);
    }

    // SEND CODE ----------------------------------------------------
    @Operation(summary = "Send verification code", description = "Sends a verification code to a GTU email address.")
    @PostMapping("/send-verification-code")
    public ResponseEntity<Map<String, Object>> sendCode(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        try {
            userService.sendCode(email);
            return ResponseEntity.ok(Map.of("success", true, "message", "Verification code sent."));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", ex.getMessage()));
        } catch (IllegalStateException ex) {
            return ResponseEntity.status(429).body(Map.of("success", false, "message", ex.getMessage()));
        } catch (Exception ex) {
            return ResponseEntity.internalServerError().body(Map.of("success", false, "message", "Failed to send code."));
        }
    }
}
