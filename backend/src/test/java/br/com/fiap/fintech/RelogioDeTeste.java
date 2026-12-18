package br.com.fiap.fintech;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;

@TestConfiguration
public class RelogioDeTeste {

    @Bean
    @Primary
    MutableClock relogioDeTeste() {
        return new MutableClock();
    }
}
