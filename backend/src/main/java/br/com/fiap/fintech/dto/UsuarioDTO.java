package br.com.fiap.fintech.dto;

import br.com.fiap.fintech.domain.model.Usuario;

import java.time.LocalDate;

public record UsuarioDTO(
        Long id,

        String nome,

        String email,

        String cpf,

        String telefone,

        LocalDate dataCadastro) {

    public static UsuarioDTO fromEntity(Usuario u) {
        return new UsuarioDTO(u.getId(), u.getNome(), u.getEmail(), u.getCpf(), u.getTelefone(), u.getDataCadastro());
    }
}
