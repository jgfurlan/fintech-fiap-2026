package br.com.fiap.fintech.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public record ObjetivoEntradaDTO(
        @NotBlank(message = "O nome é obrigatório")
        @Size(min = 2, max = 100, message = "O nome deve ter entre 2 e 100 caracteres")
        String nome,

        @Size(max = 255, message = "A descrição deve ter no máximo 255 caracteres")
        String descricao,

        @NotNull(message = "O valor necessário é obrigatório")
        @DecimalMin(value = "0.01", message = "O valor necessário deve ser maior que zero")
        @DecimalMax(value = "9999999999999.99", message = "O valor necessário é grande demais")
        BigDecimal valorNecessario,

        @NotNull(message = "A data alvo é obrigatória")
        LocalDate dataAlvo) {
}
