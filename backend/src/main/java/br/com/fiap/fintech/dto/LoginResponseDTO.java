package br.com.fiap.fintech.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LoginResponseDTO {
    private String token;
    private String tokenType;
    private UsuarioDTO usuario;
    private String message;
}
