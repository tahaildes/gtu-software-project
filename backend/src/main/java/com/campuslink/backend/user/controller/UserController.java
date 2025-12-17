package com.campuslink.backend.user.controller;

import java.util.Map;

import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.campuslink.backend.user.dto.request.UserCreateRequestDTO;
import com.campuslink.backend.user.dto.request.UserUpdateRequestDTO;
import com.campuslink.backend.user.dto.response.UserProfileResponseDTO;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.service.UserQueryService;
import com.campuslink.backend.user.service.UserService;
import com.campuslink.backend.utils.response.RestResponse;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/users")
@Tag(name = "User API", description = "Kullanıcı yönetimi işlemleri")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final UserQueryService userQueryService;

    // GET CURRENT USER (ME) ----------------------------------------
    @Operation(summary = "Get current user", description = "Returns the authenticated user's profile information including sensitive data like phone number.")
    @GetMapping("/me")
    public ResponseEntity<UserProfileResponseDTO> getMe(Authentication authentication) {
        User currentUser = (User) authentication.getPrincipal();
        return ResponseEntity.ok(userService.getProfile(currentUser.getId()));
    }

    // GET USER BY ID -----------------------------------------------
    @Operation(summary = "Get user by ID", description = "Returns public user profile information including contact details.")
    @GetMapping("/{id}")
    public ResponseEntity<UserProfileResponseDTO> getUserById(
            @org.springframework.web.bind.annotation.PathVariable Long id) {
        return ResponseEntity.ok(userService.getProfile(id));
    }

    // SEARCH -------------------------------------------------------
    @Operation(summary = "Search users", description = "Dynamically searches users using query filters, sorting and pagination (e.g., id.eq, name.ilike, sort=name,asc, pageNo, pageSize).")
    @PostMapping("/search")
    @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "Dynamic user search filters", required = false, content = @Content(mediaType = "application/json", schema = @Schema(implementation = Map.class), examples = @ExampleObject(value = """
            {
              "pageNo": 0,
              "pageSize": 10,
              "department.ilike": "mühendislik",
              "isActive.bool": true,
              "sort": "firstName,asc"
            }
            """)))
    public ResponseEntity<Page<User>> search(
            @org.springframework.web.bind.annotation.RequestBody Map<String, Object> filters) {
        return ResponseEntity.ok(userQueryService.search(filters));
    }

    // GET USER COUNT -----------------------------------------------
    @Operation(summary = "Get total user count", description = "Returns the total number of active users.")
    @GetMapping("/count")
    public ResponseEntity<Map<String, Object>> getUserCount() {
        long count = userQueryService.getTotalCount();
        return ResponseEntity.ok(Map.of("count", count));
    }

    // CREATE -------------------------------------------------------
    @Operation(summary = "Create new user", description = "Creates a new user with GTU email verification.")
    @PostMapping("/create")
    public RestResponse<Void> createUser(
            @Valid @org.springframework.web.bind.annotation.RequestBody UserCreateRequestDTO dto) {
        return userService.create(dto);
    }

    // UPDATE -------------------------------------------------------
    @Operation(summary = "Update user", description = "Updates a user’s profile information such as name, department, phone number and about section.")
    @PutMapping("/update")
    public RestResponse<Void> update(
            @Valid @org.springframework.web.bind.annotation.RequestBody UserUpdateRequestDTO dto) {
        return userService.update(dto);
    }

    // DELETE -------------------------------------------------------
    @Operation(summary = "Delete user", description = "Deletes a user by ID after verifying that the user has no active dependencies.")
    @DeleteMapping("/delete")
    public RestResponse<Void> delete(@RequestParam Long id) {
        return userService.delete(id);
    }

    // SEND CODE ----------------------------------------------------
    @Operation(summary = "Send verification code", description = "Sends a verification code to a GTU email address.")
    @PostMapping("/send-verification-code")
    public ResponseEntity<Map<String, Object>> sendCode(
            @org.springframework.web.bind.annotation.RequestBody Map<String, String> body) {
        String email = body.get("email");
        try {
            userService.sendCode(email);
            return ResponseEntity.ok(Map.of("success", true, "message", "Verification code sent."));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", ex.getMessage()));
        } catch (IllegalStateException ex) {
            return ResponseEntity.status(429).body(Map.of("success", false, "message", ex.getMessage()));
        } catch (Exception ex) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("success", false, "message", "Failed to send code."));
        }
    }

    // UPDATE PROFILE PICTURE ----------------------------------------
    @Operation(summary = "Update profile picture", description = "Updates the user's profile picture. Deletes the old photo from storage if exists.")
    @PutMapping("/updateProfilePicture")
    public RestResponse<String> updateProfilePicture(
            @RequestParam Long userId,
            @RequestParam String photoUrl) {
        return userService.updateProfilePicture(userId, photoUrl);
    }
}
