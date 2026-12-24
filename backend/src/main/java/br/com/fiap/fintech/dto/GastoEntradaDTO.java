package br.com.fiap.fintech.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/** Sem usuarioId: o dono é sempre o usuário da sessão. Na criação, sem data e hora vale agora; na edição, mantém as atuais. */
public record GastoEntradaDTO(
        @NotNull(message = "A categoria é obrigatória")
        Long categoriaId,

        @Size(max = 150, message = "A descrição deve ter no máximo 150 caracteres")
        String descricao,

        @NotNull(message = "O valor é obrigatório")
        @DecimalMin(value = "0.01", message = "O valor deve ser maior que zero")
        @DecimalMax(value = "9999999999999.99", message = "O valor é grande demais")
        BigDecimal valor,

        LocalDateTime dataHora) {
}
