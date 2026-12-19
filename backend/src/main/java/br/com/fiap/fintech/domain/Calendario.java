package br.com.fiap.fintech.domain;

import org.springframework.stereotype.Component;

import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;

/** "Hoje" e "este mês" no fuso de São Paulo, qualquer que seja o fuso do servidor. */
@Component
public class Calendario {

    private static final ZoneId SAO_PAULO = ZoneId.of("America/Sao_Paulo");

    private final Clock relogio;

    public Calendario(Clock relogio) {
        this.relogio = relogio;
    }

    public LocalDate hoje() {
        return LocalDate.ofInstant(relogio.instant(), SAO_PAULO);
    }

    /** Sem os segundos: é a precisão que os formulários mostram. */
    public LocalDateTime agora() {
        return LocalDateTime.ofInstant(relogio.instant(), SAO_PAULO).truncatedTo(ChronoUnit.MINUTES);
    }

    public YearMonth mesAtual() {
        return YearMonth.from(hoje());
    }
}
