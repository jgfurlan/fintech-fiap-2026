package br.com.fiap.fintech.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/** Regra de senha da Fase 2: 6 a 128 caracteres, com ao menos uma letra e um número. */
@Documented
@Constraint(validatedBy = SenhaValidaValidator.class)
@Target({ElementType.FIELD, ElementType.PARAMETER, ElementType.RECORD_COMPONENT})
@Retention(RetentionPolicy.RUNTIME)
public @interface SenhaValida {

    String message() default "A senha deve ter de 6 a 128 caracteres, com letras e números";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}
