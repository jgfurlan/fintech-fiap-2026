package br.com.fiap.fintech.config;

import br.com.fiap.fintech.security.SenhaHash;
import org.junit.jupiter.api.Test;
import org.springframework.core.io.ClassPathResource;

import java.nio.charset.StandardCharsets;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import static org.assertj.core.api.Assertions.assertThat;

/** Pedido: nenhuma senha em texto puro; os usuários sintéticos do README (admin123, fiap2026) entram com hash. */
class SeedSenhasTest {

    @Test
    void seededUsersHoldVerifiableHashesOfTheDocumentedPasswords() throws Exception {
        String sql = new ClassPathResource("db/seed/dados-sinteticos.sql").getContentAsString(StandardCharsets.UTF_8);
        SenhaHash hash = new SenhaHash();

        assertThat(hashDe(sql, "admin@fintech.com")).satisfies(h -> assertThat(hash.confere("admin123", h)).isTrue());
        assertThat(hashDe(sql, "aluno@example.com")).satisfies(h -> assertThat(hash.confere("fiap2026", h)).isTrue());
        assertThat(sql).doesNotContain("'admin123'", "'fiap2026'");
    }

    private static String hashDe(String sql, String email) {
        Matcher m = Pattern.compile("'" + Pattern.quote(email) + "', '(v1\\$[^']+)'").matcher(sql);
        assertThat(m.find()).as(email).isTrue();
        return m.group(1);
    }
}
