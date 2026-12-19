package br.com.fiap.fintech.validation;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

public class SenhaValidaValidator implements ConstraintValidator<SenhaValida, String> {

    public static final int MINIMO = 6;
    // O teto limita o custo de um PBKDF2 sobre uma senha enorme.
    public static final int MAXIMO = 128;
    public static final String MENSAGEM_DE_SENHA_COMUM = "Essa senha é muito comum. Escolha outra.";

    // O cabeçalho do arquivo começa com "# "; uma senha real pode começar com "#".
    // ASVS 5.0 6.2.4: a senha nova não pode estar entre as mais comuns que já cumprem a regra do app.
    private static final Set<String> COMUNS = carregarComuns();

    static int quantidadeDeSenhasComuns() {
        return COMUNS.size();
    }

    @Override
    public boolean isValid(String senha, ConstraintValidatorContext contexto) {
        if (senha == null) {
            return true; // a obrigatoriedade é do @NotBlank
        }
        boolean cumpreARegra = senha.length() >= MINIMO && senha.length() <= MAXIMO
                && senha.chars().anyMatch(Character::isLetter)
                && senha.chars().anyMatch(Character::isDigit);
        if (!cumpreARegra) {
            return false;
        }
        if (COMUNS.contains(senha.toLowerCase(Locale.ROOT))) {
            if (contexto != null) {
                contexto.disableDefaultConstraintViolation();
                contexto.buildConstraintViolationWithTemplate(MENSAGEM_DE_SENHA_COMUM).addConstraintViolation();
            }
            return false;
        }
        return true;
    }

    private static Set<String> carregarComuns() {
        try (InputStream entrada = SenhaValidaValidator.class.getResourceAsStream("/senhas-comuns.txt")) {
            if (entrada == null) {
                throw new IllegalStateException("senhas-comuns.txt não está no classpath");
            }
            return new BufferedReader(new InputStreamReader(entrada, StandardCharsets.UTF_8)).lines()
                    .filter(linha -> !linha.isBlank() && !linha.startsWith("# "))
                    .collect(Collectors.toUnmodifiableSet());
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }
}
