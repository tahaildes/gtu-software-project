package com.campuslink.backend.report.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
public class ReportLinkService {

    private final String reportBasePath;

    public ReportLinkService(@Value("${app.report.base-path:/report}") String reportBasePath) {
        this.reportBasePath = StringUtils.hasText(reportBasePath) ? reportBasePath : "/report";
    }

    public String buildReportLink(Long userId, Long productId) {
        StringBuilder builder = new StringBuilder(reportBasePath);
        if (!reportBasePath.contains("?")) {
            builder.append("?userId=").append(userId);
        } else if (reportBasePath.endsWith("?") || reportBasePath.endsWith("&")) {
            builder.append("userId=").append(userId);
        } else {
            builder.append("&userId=").append(userId);
        }

        builder.append("&productId=").append(productId);
        return builder.toString();
    }
}
