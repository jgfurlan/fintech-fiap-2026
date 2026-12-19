package br.com.fiap.fintech.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/** Uma data estritamente anterior ao dia de hoje em São Paulo. */
@Documented
@Constraint(validatedBy = AntesDeHojeValidator.class)
@Target({ElementType.FIELD, ElementType.PARAMETER, ElementType.RECORD_COMPONENT})
@Retention(RetentionPolicy.RUNTIME)
public @interface AntesDeHoje {

    String message() default "A data precisa ser antes de hoje";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}
