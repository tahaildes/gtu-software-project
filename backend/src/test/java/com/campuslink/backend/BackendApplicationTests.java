package com.campuslink.backend;

import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
@Disabled("Integration test - requires environment variables (DB_URL, DB_USERNAME, DB_PASSWORD, JWT_SECRET)")
class BackendApplicationTests {

    @Test
    void contextLoads() {
    }

}
