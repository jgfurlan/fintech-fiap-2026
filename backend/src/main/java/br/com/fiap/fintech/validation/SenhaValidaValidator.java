package br.com.fiap.fintech.validation;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class SenhaValidaValidator implements ConstraintValidator<SenhaValida, String> {

    public static final int MINIMO = 6;
    // O teto limita o custo de um PBKDF2 sobre uma senha enorme.
    public static final int MAXIMO = 128;

    @Override
    public boolean isValid(String senha, ConstraintValidatorContext contexto) {
        if (senha == null) {
            return true; // a obrigatoriedade é do @NotBlank
        }
        return senha.length() >= MINIMO && senha.length() <= MAXIMO
                && senha.chars().anyMatch(Character::isLetter)
                && senha.chars().anyMatch(Character::isDigit);
    }
}
