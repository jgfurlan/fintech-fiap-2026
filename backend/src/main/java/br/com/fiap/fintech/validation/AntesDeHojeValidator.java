package br.com.fiap.fintech.validation;

import br.com.fiap.fintech.domain.Calendario;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

import java.time.LocalDate;

/** "Hoje" vem do Calendario, não do fuso do servidor: às 22h em São Paulo, em UTC já é amanhã. */
public class AntesDeHojeValidator implements ConstraintValidator<AntesDeHoje, LocalDate> {

    private final Calendario calendario;

    public AntesDeHojeValidator(Calendario calendario) {
        this.calendario = calendario;
    }

    @Override
    public boolean isValid(LocalDate data, ConstraintValidatorContext contexto) {
        return data == null || data.isBefore(calendario.hoje());
    }
}
