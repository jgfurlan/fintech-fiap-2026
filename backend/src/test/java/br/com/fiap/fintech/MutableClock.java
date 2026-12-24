package br.com.fiap.fintech;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;

/** Relógio que os testes avançam para vencer janelas de bloqueio, links e sessões sem esperar. */
public class MutableClock extends Clock {

    private volatile Instant agora = Instant.now();

    /** Fixa o instante; quem usar volta ao presente no fim, porque o contexto do Spring é reaproveitado. */
    public void definir(Instant instante) {
        agora = instante;
    }

    public void avancar(Duration duracao) {
        agora = agora.plus(duracao);
    }

    @Override
    public ZoneId getZone() {
        return ZoneOffset.UTC;
    }

    @Override
    public Clock withZone(ZoneId zone) {
        return this;
    }

    @Override
    public Instant instant() {
        return agora;
    }
}
