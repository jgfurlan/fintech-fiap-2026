package br.com.fiap.fintech.security;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicReference;

/**
 * Limite de tentativas por chave (e-mail ou usuário) numa janela fixa que começa na primeira tentativa.
 * Fica na memória do processo: some ao reiniciar e não vale entre várias instâncias, o que basta
 * para uma única API local.
 */
public class LimiteDeTentativas {

    private static final int TETO_DE_CHAVES = 10_000;

    private record Janela(int falhas, Instant inicio) {
    }

    private final int maximo;
    private final Duration duracao;
    private final Clock relogio;
    private final ConcurrentHashMap<String, Janela> janelas = new ConcurrentHashMap<>();

    public LimiteDeTentativas(int maximo, Duration duracao, Clock relogio) {
        this.maximo = maximo;
        this.duracao = duracao;
        this.relogio = relogio;
    }

    /**
     * Conta uma tentativa antes de ela ser conferida, de forma atômica: pedidos simultâneos não passam
     * todos pelo limite enquanto a falha ainda não foi registrada. Devolve o tempo de bloqueio quando a
     * chave já gastou as tentativas da janela (e nada é contado), ou vazio quando a tentativa pode seguir.
     * Quem acerta chama {@link #limpar}.
     */
    public Optional<Duration> reservar(String chave) {
        Instant agora = relogio.instant();
        if (janelas.size() >= TETO_DE_CHAVES) {
            janelas.values().removeIf(j -> !agora.isBefore(j.inicio().plus(duracao)));
        }
        AtomicReference<Duration> bloqueio = new AtomicReference<>();
        janelas.compute(chave, (k, atual) -> {
            if (atual == null || !agora.isBefore(atual.inicio().plus(duracao))) {
                return new Janela(1, agora);
            }
            if (atual.falhas() >= maximo) {
                bloqueio.set(Duration.between(agora, atual.inicio().plus(duracao)));
                return atual;
            }
            return new Janela(atual.falhas() + 1, atual.inicio());
        });
        return Optional.ofNullable(bloqueio.get());
    }

    public void limpar(String chave) {
        janelas.remove(chave);
    }
}
