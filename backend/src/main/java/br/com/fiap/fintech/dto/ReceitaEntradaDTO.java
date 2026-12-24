package br.com.fiap.fintech.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

/** Sem usuarioId: o dono é sempre o usuário da sessão. Na criação, sem data vale hoje; na edição, mantém a data. */
public record ReceitaEntradaDTO(
        @NotBlank(message = "A descrição é obrigatória")
        @Size(min = 2, max = 150, message = "A descrição deve ter entre 2 e 150 caracteres")
        String descricao,

        @NotNull(message = "O valor é obrigatório")
        @DecimalMin(value = "0.01", message = "O valor deve ser maior que zero")
        @DecimalMax(value = "9999999999999.99", message = "O valor é grande demais")
        BigDecimal valor,

        LocalDate data) {
}
