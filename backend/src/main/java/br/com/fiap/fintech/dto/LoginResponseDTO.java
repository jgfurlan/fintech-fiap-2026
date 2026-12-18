package br.com.fiap.fintech.dto;

public record LoginResponseDTO(
        String token,

        String tokenType,

        UsuarioDTO usuario,

        String message) {
}
