package br.com.fiap.fintech.dto;

import br.com.fiap.fintech.domain.model.Genero;
import br.com.fiap.fintech.domain.model.Usuario;

import java.time.LocalDate;

/** O que a pessoa vê de si mesma. Sem id: nada na API recebe nem devolve o id de um usuário. */
public record UsuarioDTO(
        String nome,

        String email,

        LocalDate dataCadastro,

        LocalDate nascimento,

        Genero genero) {

    public static UsuarioDTO fromEntity(Usuario u) {
        return new UsuarioDTO(u.getNome(), u.getEmail(), u.getDataCadastro(), u.getNascimento(),
                u.getGenero());
    }
}
