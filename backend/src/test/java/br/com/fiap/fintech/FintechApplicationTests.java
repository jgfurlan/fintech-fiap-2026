package br.com.fiap.fintech;

import br.com.fiap.fintech.config.DatabaseSeeder;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.ApplicationContext;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
class FintechApplicationTests {

    @Autowired
    private ApplicationContext context;

    @Test
    void contextLoads() {
    }

    @Test
    void seederIsAbsentOutsideTheDevProfile() {
        assertThat(context.getBeanNamesForType(DatabaseSeeder.class)).isEmpty();
    }
}
