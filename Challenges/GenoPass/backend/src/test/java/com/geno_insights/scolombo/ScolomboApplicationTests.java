package com.geno_insights.scolombo;

import static org.junit.jupiter.api.Assertions.assertNotNull;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class ScolomboApplicationTests {

    @Test
    void contextLoads() {}

    @Test
    void mainMethodTest() {
        ScolomboApplication app = new ScolomboApplication();
        assertNotNull(app);
    }
}
