package br.com.fiap.fintech.validation;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import static org.assertj.core.api.Assertions.assertThat;

/** Pedido: regra de senha da Fase 2 (6+ com letras e números) e ASVS 5.0 6.2.4 (sem senhas comuns), em Bean Validation. */
class SenhaValidaTest {

    private final SenhaValidaValidator validador = new SenhaValidaValidator();

    @ParameterizedTest
    @ValueSource(strings = {"abc12", "abcdefgh", "12345678", "      ", "a1"})
    void refusesShortOrMissingLettersOrDigits(String senha) {
        assertThat(validador.isValid(senha, null)).isFalse();
    }

    @ParameterizedTest
    @ValueSource(strings = {"abc123x9", "senha2026", "Ação2026", "a1b2c3d4e5f6"})
    void acceptsSixOrMoreWithLettersAndDigits(String senha) {
        assertThat(validador.isValid(senha, null)).isTrue();
    }

    @ParameterizedTest
    @ValueSource(strings = {"abc123", "Password1", "ABC123", "1q2w3e4r"})
    void refusesCommonPasswordsEvenInOtherCase(String senha) {
        assertThat(validador.isValid(senha, null)).isFalse();
    }

    @Test
    void loadsAllThreeThousandCommonPasswordsIncludingOnesThatStartWithAHash() {
        assertThat(SenhaValidaValidator.quantidadeDeSenhasComuns()).isEqualTo(3000);
        assertThat(validador.isValid("#1bitch", null)).isFalse();
    }

    @Test
    void refusesAboveTheCap() {
        assertThat(validador.isValid("a1".repeat(65), null)).isFalse();
        assertThat(validador.isValid("a1".repeat(64), null)).isTrue();
    }
}
