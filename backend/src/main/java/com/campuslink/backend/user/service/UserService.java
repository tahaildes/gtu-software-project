package com.campuslink.backend.user.service;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.user.create.service.UserCreateService;
import com.campuslink.backend.user.delete.service.UserDeleteService;
import com.campuslink.backend.user.dto.request.UserCreateRequestDTO;
import com.campuslink.backend.user.dto.request.UserUpdateRequestDTO;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.repository.UserRepository;
import com.campuslink.backend.user.update.service.UserUpdateService;
import com.campuslink.backend.utils.response.RestResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@RequiredArgsConstructor
@Transactional
@Service
public class UserService {

    private final UserCreateService userCreateService;
    private final UserUpdateService userUpdateService;
    private final UserDeleteService userDeleteService;
    private final VerificationService verificationService;
    private final UserRepository userRepository;

    public RestResponse<Void> create(UserCreateRequestDTO dto) {
        return userCreateService.createUser(dto);
    }

    public RestResponse<Void> update(UserUpdateRequestDTO dto) {
        User user = findByIdInternal(dto.id());
        return userUpdateService.updateUser(dto, user);
    }

    public RestResponse<Void> delete(Long id) {
        User user = findByIdInternal(id);
        
        return userDeleteService.deleteUser(user);
    }

    public void sendCode(String email) {
        verificationService.generateAndSendCode(email);
    }

    public User findByIdInternal(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new BusinessException("User not found."));
    }
}