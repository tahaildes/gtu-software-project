package com.campuslink.backend.user.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.campuslink.backend.user.service.UserForgotService;

@RestController
@RequestMapping("/api/users")
public class ForgotController {

    private final UserForgotService forgotService;

    public ForgotController(UserForgotService forgotService) {
        this.forgotService = forgotService;
    }

    // frontend çağırıyor: POST /users/forgot/send-code
    @PostMapping("/forgot/send-code")
    public ResponseEntity<Map<String, Object>> sendCode(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        try {
            forgotService.sendCode(email);
            return ResponseEntity.ok(Map.of("success", true, "message", "Verification code sent."));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", ex.getMessage()));
        } catch (IllegalStateException ex) {
            return ResponseEntity.status(429).body(Map.of("success", false, "message", ex.getMessage()));
        } catch (Exception ex) {
            return ResponseEntity.internalServerError().body(Map.of("success", false, "message", "Failed to send code."));
        }
    }

    // frontend çağırıyor: POST /auth/forgot/reset
    @PostMapping("/forgot/reset")
    public ResponseEntity<Map<String, Object>> resetPassword(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String code = body.get("code");
        String newPassword = body.get("newPassword");
        try {
            forgotService.resetPassword(email, code, newPassword);
            return ResponseEntity.ok(Map.of("success", true, "message", "Password reset successful."));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", ex.getMessage()));
        } catch (Exception ex) {
            return ResponseEntity.internalServerError().body(Map.of("success", false, "message", "Failed to reset password."));
        }
    }
}
