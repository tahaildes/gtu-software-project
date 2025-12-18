package com.campuslink.backend.user.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserProfileResponseDTO {
    private Long id;
    private String email;
    private String fullName;
    private String department;
    private String classLevel;
    private String phoneNumber;
    private String profilePhotoUrl;
    private String about;
    private Integer donationPoints;
    private Integer reservedPoints;
    private LocalDateTime createdAt;
}
