package br.com.fiap.fintech.dto;

import br.com.fiap.fintech.validation.SenhaValida;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;

public record AlterarSenhaDTO(
        @NotBlank(message = "A senha atual é obrigatória")
        String senhaAtual,

        @NotBlank(message = "A nova senha é obrigatória")
        @SenhaValida
        String novaSenha,

        String confirmacao) {

    @JsonIgnore
    @AssertTrue(message = "A confirmação não é igual à nova senha")
    public boolean isConfirmacaoConfere() {
        return novaSenha != null && novaSenha.equals(confirmacao);
    }
}
