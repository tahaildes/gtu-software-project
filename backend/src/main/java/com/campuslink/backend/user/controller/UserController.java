package com.campuslink.backend.user.controller;

import com.campuslink.backend.user.dto.request.UserCreateRequestDTO;
import com.campuslink.backend.user.service.UserService;
import com.campuslink.backend.utils.response.RestResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
@Tag(name = "User API", description = "Kullanıcı yönetimi işlemleri")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @Operation(summary = "Yeni kullanıcı oluştur", description = "GTÜ e-posta adresiyle yeni kullanıcı kaydı oluşturur.")
    @PostMapping("/create")
    public RestResponse<Void> createUser(@Valid @RequestBody UserCreateRequestDTO dto) {
        return userService.create(dto);
    }
}
