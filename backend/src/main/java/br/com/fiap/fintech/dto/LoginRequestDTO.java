package br.com.fiap.fintech.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LoginRequestDTO {

    @NotBlank(message = "O email é obrigatório")
    @Email(message = "O email fornecido é inválido")
    private String email;

    @NotBlank(message = "A senha é obrigatória")
    private String senha;
}
