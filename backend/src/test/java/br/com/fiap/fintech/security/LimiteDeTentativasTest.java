package br.com.fiap.fintech.security;

import br.com.fiap.fintech.MutableClock;
import org.junit.jupiter.api.Test;

import java.time.Duration;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.ArrayList;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

/** Pedido: limite de tentativas de login em memória, que vale também para pedidos paralelos. */
class LimiteDeTentativasTest {

    private final MutableClock relogio = new MutableClock();
    private final LimiteDeTentativas limite = new LimiteDeTentativas(3, Duration.ofMinutes(15), relogio);

    @Test
    void blocksTheFourthAttemptForTheRestOfTheWindow() {
        assertThat(limite.reservar("a")).isEmpty();
        assertThat(limite.reservar("a")).isEmpty();
        assertThat(limite.reservar("a")).isEmpty();

        assertThat(limite.reservar("a")).contains(Duration.ofMinutes(15));
        relogio.avancar(Duration.ofMinutes(10));
        assertThat(limite.reservar("a")).contains(Duration.ofMinutes(5));
    }

    @Test
    void windowEndsAndCountStartsOver() {
        for (int i = 0; i < 3; i++) {
            limite.reservar("a");
        }
        relogio.avancar(Duration.ofMinutes(15));

        assertThat(limite.reservar("a")).isEmpty();
        assertThat(limite.reservar("a")).isEmpty();
    }

    @Test
    void keysDoNotShareACountAndSuccessClearsIt() {
        for (int i = 0; i < 3; i++) {
            limite.reservar("a");
        }

        assertThat(limite.reservar("b")).isEmpty();
        limite.limpar("a");
        assertThat(limite.reservar("a")).isEmpty();
    }

    @Test
    void parallelAttemptsNeverPassMoreThanTheLimit() throws Exception {
        int pedidos = 40;
        ExecutorService pool = Executors.newFixedThreadPool(8);
        try {
            List<Callable<Boolean>> tarefas = new ArrayList<>();
            for (int i = 0; i < pedidos; i++) {
                tarefas.add(() -> limite.reservar("a").isEmpty());
            }
            long liberadas = 0;
            for (Future<Boolean> f : pool.invokeAll(tarefas)) {
                if (f.get()) {
                    liberadas++;
                }
            }
            assertThat(liberadas).isEqualTo(3);
        } finally {
            pool.shutdownNow();
        }
    }
}
