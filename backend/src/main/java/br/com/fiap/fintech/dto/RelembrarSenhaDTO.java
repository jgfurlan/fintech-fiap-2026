package br.com.fiap.fintech.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record RelembrarSenhaDTO(
        @NotBlank(message = "O e-mail é obrigatório")
        @Email(message = "O e-mail fornecido é inválido")
        String email) {
}
