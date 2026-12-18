package br.com.fiap.fintech.exception;

import java.time.Duration;

public class TentativasExcedidasException extends RuntimeException {

    private final Duration espera;

    public TentativasExcedidasException(Duration espera) {
        super("Muitas tentativas. Tente de novo em alguns minutos.");
        this.espera = espera;
    }

    public Duration getEspera() {
        return espera;
    }
}
