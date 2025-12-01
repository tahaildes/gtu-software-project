package com.campuslink.backend.user.service;

import com.campuslink.backend.common.query.BaseQueryService;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserQueryService extends BaseQueryService<User> {

    private final UserRepository userRepository;

    @Override
    protected Page<User> execute(Specification<User> spec, Pageable pageable) {
        return userRepository.findAll(spec, pageable);
    }
}
