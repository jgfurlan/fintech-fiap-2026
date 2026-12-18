package br.com.fiap.fintech.security;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Limite de falhas por chave (e-mail ou usuário) numa janela fixa que começa na primeira falha.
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

    /** O tempo que falta para a chave poder tentar de novo, ou vazio se ela pode tentar agora. */
    public Optional<Duration> bloqueioRestante(String chave) {
        Janela janela = janelas.get(chave);
        if (janela == null || janela.falhas() < maximo) {
            return Optional.empty();
        }
        Duration restante = Duration.between(relogio.instant(), janela.inicio().plus(duracao));
        return restante.isNegative() || restante.isZero() ? Optional.empty() : Optional.of(restante);
    }

    public void registrarFalha(String chave) {
        Instant agora = relogio.instant();
        if (janelas.size() >= TETO_DE_CHAVES) {
            janelas.values().removeIf(j -> !agora.isBefore(j.inicio().plus(duracao)));
        }
        janelas.compute(chave, (k, atual) -> atual == null || !agora.isBefore(atual.inicio().plus(duracao))
                ? new Janela(1, agora)
                : new Janela(atual.falhas() + 1, atual.inicio()));
    }

    public void limpar(String chave) {
        janelas.remove(chave);
    }
}
