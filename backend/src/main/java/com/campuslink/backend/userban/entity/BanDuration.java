package com.campuslink.backend.userban.entity;

import java.time.LocalDateTime;

public enum BanDuration {
    ONE_DAY(1),
    ONE_WEEK(7),
    ONE_MONTH(30),
    PERMANENT(-1);

    private final int days;

    BanDuration(int days) {
        this.days = days;
    }

    public int getDays() {
        return days;
    }

    public LocalDateTime getExpiryDate() {
        if (this == PERMANENT) {
            return null;
        }
        return LocalDateTime.now().plusDays(days);
    }
}
