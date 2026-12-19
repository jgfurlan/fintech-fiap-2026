package br.com.fiap.fintech.dto;

import br.com.fiap.fintech.domain.model.Genero;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import br.com.fiap.fintech.validation.AntesDeHoje;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record AtualizarPerfilDTO(
        @NotBlank(message = "O nome é obrigatório")
        @Size(min = 2, max = 100, message = "O nome deve ter entre 2 e 100 caracteres")
        String nome,

        @NotBlank(message = "O e-mail é obrigatório")
        @Email(message = "O e-mail fornecido é inválido")
        @Size(max = 120, message = "O e-mail deve ter no máximo 120 caracteres")
        String email,

        @NotNull(message = "A data de nascimento é obrigatória")
        @AntesDeHoje(message = "A data de nascimento precisa ser antes de hoje")
        LocalDate nascimento,

        @NotNull(message = "O gênero é obrigatório")
        Genero genero) {
}
