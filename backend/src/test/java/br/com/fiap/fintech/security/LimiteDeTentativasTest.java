package br.com.fiap.fintech.security;

import br.com.fiap.fintech.MutableClock;
import org.junit.jupiter.api.Test;

import java.time.Duration;

import static org.assertj.core.api.Assertions.assertThat;

/** Pedido: limite de tentativas de login em memória. */
class LimiteDeTentativasTest {

    private final MutableClock relogio = new MutableClock();
    private final LimiteDeTentativas limite = new LimiteDeTentativas(3, Duration.ofMinutes(15), relogio);

    @Test
    void blocksOnTheThirdFailureForTheRestOfTheWindow() {
        limite.registrarFalha("a");
        limite.registrarFalha("a");
        assertThat(limite.bloqueioRestante("a")).isEmpty();

        limite.registrarFalha("a");

        assertThat(limite.bloqueioRestante("a")).contains(Duration.ofMinutes(15));
        relogio.avancar(Duration.ofMinutes(10));
        assertThat(limite.bloqueioRestante("a")).contains(Duration.ofMinutes(5));
    }

    @Test
    void windowEndsAndCountStartsOver() {
        for (int i = 0; i < 3; i++) {
            limite.registrarFalha("a");
        }
        relogio.avancar(Duration.ofMinutes(15));

        assertThat(limite.bloqueioRestante("a")).isEmpty();
        limite.registrarFalha("a");
        assertThat(limite.bloqueioRestante("a")).isEmpty();
    }

    @Test
    void keysDoNotShareACountAndSuccessClearsIt() {
        for (int i = 0; i < 3; i++) {
            limite.registrarFalha("a");
        }

        assertThat(limite.bloqueioRestante("b")).isEmpty();
        limite.limpar("a");
        assertThat(limite.bloqueioRestante("a")).isEmpty();
    }
}
