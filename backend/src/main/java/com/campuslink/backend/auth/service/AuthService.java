package com.campuslink.backend.auth.service;

import java.time.LocalDateTime;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.campuslink.backend.auth.dto.request.LoginRequestDTO;
import com.campuslink.backend.auth.dto.response.LoginResponseDTO;
import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.security.JwtTokenProvider;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.repository.UserRepository;
import com.campuslink.backend.userban.repository.UserBanRepository;
import com.campuslink.backend.utils.response.RestResponse;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;
    private final UserBanRepository userBanRepository;

    public RestResponse<LoginResponseDTO> login(@Valid LoginRequestDTO request) {

        User user = userRepository
                .findByEmailIgnoreCase(request.email())
                .orElseThrow(() -> new BusinessException(
                        "User with this email does not exist.",
                        HttpStatus.NOT_FOUND));

        if (Boolean.FALSE.equals(user.getIsActive())) {
            throw new BusinessException(
                    "Your account is inactive. Please contact support.",
                    HttpStatus.FORBIDDEN);
        }

        // Check if user is banned
        if (userBanRepository.existsByUserIdAndIsActiveTrue(user.getId())) {
            throw new BusinessException(
                    "Your account has been banned. Please contact support.",
                    HttpStatus.FORBIDDEN);
        }

        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new BusinessException(
                    "Incorrect email or password.",
                    HttpStatus.UNAUTHORIZED);
        }

        user.setLastLoginAt(LocalDateTime.now());
        userRepository.save(user);

        String accessToken = tokenProvider.generateAccessToken(user);

        LoginResponseDTO response = new LoginResponseDTO(
                accessToken,
                "Bearer",
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                user.getRole().name());

        return RestResponse.success(response, "Login successful.");
    }

    public boolean validateToken(String token) {
        return tokenProvider.validateToken(token);
    }

    public Long getUserIdFromToken(String token) {
        return tokenProvider.getUserId(token);
    }

    public String generateTokenForUser(User user) {
        return tokenProvider.generateAccessToken(user);
    }
}
