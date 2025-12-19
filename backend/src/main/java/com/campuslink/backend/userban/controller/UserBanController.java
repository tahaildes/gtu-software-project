package com.campuslink.backend.userban.controller;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.entity.UserRole;
import com.campuslink.backend.userban.dto.request.UserBanCreateRequestDTO;
import com.campuslink.backend.userban.entity.UserBan;
import com.campuslink.backend.userban.service.UserBanQueryService;
import com.campuslink.backend.userban.service.UserBanService;
import com.campuslink.backend.utils.response.RestResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/user-bans")
@Tag(name = "User Ban API", description = "Kullanıcı yasaklama işlemleri")
@RequiredArgsConstructor
public class UserBanController {

    private final UserBanService userBanService;
    private final UserBanQueryService userBanQueryService;

    // BAN -------------------------------------------------------
    @Operation(summary = "Ban user", description = "Bir kullanıcıyı belirtilen süre için yasaklar. Sadece ADMIN rolündeki kullanıcılar bu işlemi yapabilir.")
    @PostMapping("/ban")
    public RestResponse<Void> banUser(@Valid @RequestBody UserBanCreateRequestDTO dto) {
        User currentUser = getCurrentAdminUser();
        return userBanService.ban(dto, currentUser);
    }

    // UNBAN -------------------------------------------------------
    @Operation(summary = "Unban user", description = "Bir kullanıcının yasağını kaldırır. Sadece ADMIN rolündeki kullanıcılar bu işlemi yapabilir.")
    @DeleteMapping("/unban")
    public RestResponse<Void> unbanUser(@RequestParam Long banId) {
        getCurrentAdminUser(); // Admin kontrolü
        return userBanService.unban(banId);
    }

    // CHECK -------------------------------------------------------
    @Operation(summary = "Check if user is banned", description = "Bir kullanıcının aktif bir yasağı olup olmadığını kontrol eder. Sadece ADMIN rolündeki kullanıcılar bu işlemi yapabilir.")
    @GetMapping("/check/{userId}")
    public ResponseEntity<Map<String, Object>> checkBanStatus(@PathVariable Long userId) {
        getCurrentAdminUser(); // Admin kontrolü
        boolean isBanned = userBanService.isUserBanned(userId);
        return ResponseEntity.ok(Map.of(
                "userId", userId,
                "isBanned", isBanned));
    }

    // SEARCH -------------------------------------------------------
    @Operation(summary = "Search bans", description = "Yasakları dinamik filtrelerle arar. Sadece ADMIN rolündeki kullanıcılar bu işlemi yapabilir.")
    @PostMapping("/search")
    @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "Dynamic ban search filters", required = false, content = @Content(mediaType = "application/json", schema = @Schema(implementation = Map.class), examples = @ExampleObject(value = """
            {
              "pageNo": 0,
              "pageSize": 10,
              "isActive.bool": true,
              "sort": "createdAt,desc"
            }
            """)))
    public ResponseEntity<Page<UserBan>> search(@RequestBody Map<String, Object> filters) {
        getCurrentAdminUser(); // Admin kontrolü
        return ResponseEntity.ok(userBanQueryService.search(filters));
    }

    /**
     * Login olan kullanıcıyı SecurityContext'ten alır ve ADMIN olup olmadığını
     * kontrol eder.
     * ADMIN değilse BusinessException fırlatır.
     */
    private User getCurrentAdminUser() {
        Object principal = SecurityContextHolder.getContext().getAuthentication() != null
                ? SecurityContextHolder.getContext().getAuthentication().getPrincipal()
                : null;

        if (!(principal instanceof User)) {
            throw new BusinessException("Authentication required.", HttpStatus.UNAUTHORIZED);
        }

        User user = (User) principal;
        if (user.getRole() == null || user.getRole() != UserRole.ADMIN) {
            throw new BusinessException("Only admin users can perform this action.", HttpStatus.FORBIDDEN);
        }

        return user;
    }
}
