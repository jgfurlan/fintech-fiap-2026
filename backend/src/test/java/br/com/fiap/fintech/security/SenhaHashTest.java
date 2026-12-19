package br.com.fiap.fintech.security;

import org.junit.jupiter.api.Test;

import java.util.Base64;

import static org.assertj.core.api.Assertions.assertThat;

/** Pedido: PBKDF2WithHmacSHA256 do JDK, 600.000 iterações, salt aleatório de 16 bytes, formato com versão. */
class SenhaHashTest {

    private final SenhaHash hash = new SenhaHash();

    @Test
    void storedValueCarriesVersionAlgorithmIterationsAndA16ByteSalt() {
        String[] partes = hash.gerar("senha2026").split("\\$");

        assertThat(partes).hasSize(5);
        assertThat(partes[0]).isEqualTo("v1");
        assertThat(partes[1]).isEqualTo("pbkdf2-sha256");
        assertThat(partes[2]).isEqualTo("600000");
        assertThat(Base64.getDecoder().decode(partes[3])).hasSize(16);
        assertThat(Base64.getDecoder().decode(partes[4])).hasSize(32);
    }

    @Test
    void theProductionBeanHashesWithSixHundredThousandIterations() {
        try (var contexto = new org.springframework.context.annotation.AnnotationConfigApplicationContext(SenhaHash.class)) {
            String[] partes = contexto.getBean(SenhaHash.class).gerar("senha2026").split("\\$");

            assertThat(partes[2]).isEqualTo("600000");
        }
    }

    @Test
    void storedValueFitsTheColumn() {
        assertThat(hash.gerar("senha2026").length()).isLessThanOrEqualTo(100);
    }

    @Test
    void eachHashUsesANewSaltButBothVerify() {
        String primeiro = hash.gerar("senha2026");
        String segundo = hash.gerar("senha2026");

        assertThat(primeiro).isNotEqualTo(segundo);
        assertThat(hash.confere("senha2026", primeiro)).isTrue();
        assertThat(hash.confere("senha2026", segundo)).isTrue();
    }

    @Test
    void wrongPasswordDoesNotVerify() {
        assertThat(hash.confere("senha2027", hash.gerar("senha2026"))).isFalse();
    }

    @Test
    void independentlyComputedPbkdf2VectorVerifies() {
        // Vetor calculado fora do código com o PBKDF2-HMAC-SHA256, 600000 iterações,
        // salt de 16 bytes zero, senha "senha2026".
        String guardado = "v1$pbkdf2-sha256$600000$AAAAAAAAAAAAAAAAAAAAAA$"
                + "9EvBz1yABpdDy0tiiQ/B9cAlsOc3rPfBBJaB0APS9Sw";

        assertThat(hash.confere("senha2026", guardado)).isTrue();
    }

    @Test
    void tamperedOrMalformedStoredValuesAreFalseAndNeverThrow() {
        String valido = hash.gerar("senha2026");
        String adulterado = valido.substring(0, valido.length() - 2) + "AA";

        assertThat(hash.confere("senha2026", adulterado)).isFalse();
        for (String guardado : new String[] {null, "", "senha2026", "v2$pbkdf2-sha256$600000$AA$AA",
                "v1$pbkdf2-sha256$abc$AAAAAAAAAAAAAAAAAAAAAA$AA", "v1$pbkdf2-sha256$600000$!!!$!!!",
                "v1$pbkdf2-sha256$99999999$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"}) {
            assertThat(hash.confere("senha2026", guardado)).as(String.valueOf(guardado)).isFalse();
        }
    }
}
