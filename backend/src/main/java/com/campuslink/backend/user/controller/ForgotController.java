package com.campuslink.backend.user.controller;

import com.campuslink.backend.user.service.UserForgotService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@Tag(name = "User Forgot/Reset API", description = "Password reset and verification code operations")
public class ForgotController {

    private final UserForgotService forgotService;

    // SEND RESET CODE ---------------------------------------------------------
    @Operation(
            summary = "Send password reset verification code",
            description = "Sends a verification code to the user’s GTU email for password reset."
    )
    @PostMapping("/forgot/send-code")
    public ResponseEntity<Map<String, Object>> sendCode(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        try {
            forgotService.sendCode(email);
            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Verification code sent."
            ));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", ex.getMessage()
            ));
        } catch (IllegalStateException ex) {
            return ResponseEntity.status(429).body(Map.of(
                    "success", false,
                    "message", ex.getMessage()
            ));
        } catch (Exception ex) {
            return ResponseEntity.internalServerError().body(Map.of(
                    "success", false,
                    "message", "Failed to send verification code."
            ));
        }
    }

    // RESET PASSWORD ----------------------------------------------------------
    @Operation(
            summary = "Reset password",
            description = "Resets the user's password using the email, verification code and new password."
    )
    @PostMapping("/forgot/reset")
    public ResponseEntity<Map<String, Object>> resetPassword(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String code = body.get("code");
        String newPassword = body.get("newPassword");

        try {
            forgotService.resetPassword(email, code, newPassword);
            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Password reset successful."
            ));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", ex.getMessage()
            ));
        } catch (Exception ex) {
            return ResponseEntity.internalServerError().body(Map.of(
                    "success", false,
                    "message", "Failed to reset password."
            ));
        }
    }
}