package com.campuslink.backend.userban.service;

import com.campuslink.backend.common.query.BaseQueryService;
import com.campuslink.backend.userban.entity.UserBan;
import com.campuslink.backend.userban.repository.UserBanRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserBanQueryService extends BaseQueryService<UserBan> {

    private final UserBanRepository userBanRepository;

    @Override
    protected Page<UserBan> execute(Specification<UserBan> spec, Pageable pageable) {
        return userBanRepository.findAll(spec, pageable);
    }
}
