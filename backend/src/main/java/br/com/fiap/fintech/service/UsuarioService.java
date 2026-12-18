package br.com.fiap.fintech.service;

import br.com.fiap.fintech.domain.model.Usuario;
import br.com.fiap.fintech.dto.LoginRequestDTO;
import br.com.fiap.fintech.dto.LoginResponseDTO;
import br.com.fiap.fintech.dto.UsuarioCreateDTO;
import br.com.fiap.fintech.dto.UsuarioDTO;
import br.com.fiap.fintech.exception.BusinessException;
import br.com.fiap.fintech.exception.ResourceNotFoundException;
import br.com.fiap.fintech.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;

    @Transactional(readOnly = true)
    public List<UsuarioDTO> listarTodos() {
        return usuarioRepository.findAll().stream()
                .map(UsuarioDTO::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public UsuarioDTO buscarPorId(Long id) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado com ID: " + id));
        return UsuarioDTO.fromEntity(usuario);
    }

    @Transactional
    public UsuarioDTO criar(UsuarioCreateDTO dto) {
        if (usuarioRepository.existsByEmail(dto.getEmail())) {
            throw new BusinessException("Já existe um usuário cadastrado com o email: " + dto.getEmail());
        }
        if (usuarioRepository.existsByCpf(dto.getCpf())) {
            throw new BusinessException("Já existe um usuário cadastrado com o CPF: " + dto.getCpf());
        }

        Usuario usuario = Usuario.builder()
                .nome(dto.getNome())
                .email(dto.getEmail())
                .senha(dto.getSenha())
                .cpf(dto.getCpf())
                .telefone(dto.getTelefone())
                .build();

        Usuario salvo = usuarioRepository.save(usuario);
        return UsuarioDTO.fromEntity(salvo);
    }

    @Transactional
    public UsuarioDTO atualizar(Long id, UsuarioCreateDTO dto) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado com ID: " + id));

        if (!usuario.getEmail().equalsIgnoreCase(dto.getEmail()) && usuarioRepository.existsByEmail(dto.getEmail())) {
            throw new BusinessException("Já existe outro usuário cadastrado com o email: " + dto.getEmail());
        }
        if (!usuario.getCpf().equalsIgnoreCase(dto.getCpf()) && usuarioRepository.existsByCpf(dto.getCpf())) {
            throw new BusinessException("Já existe outro usuário cadastrado com o CPF: " + dto.getCpf());
        }

        usuario.setNome(dto.getNome());
        usuario.setEmail(dto.getEmail());
        if (dto.getSenha() != null && !dto.getSenha().isBlank()) {
            usuario.setSenha(dto.getSenha());
        }
        usuario.setCpf(dto.getCpf());
        usuario.setTelefone(dto.getTelefone());

        Usuario atualizado = usuarioRepository.save(usuario);
        return UsuarioDTO.fromEntity(atualizado);
    }

    @Transactional
    public void deletar(Long id) {
        if (!usuarioRepository.existsById(id)) {
            throw new ResourceNotFoundException("Usuário não encontrado com ID: " + id);
        }
        usuarioRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public LoginResponseDTO autenticar(LoginRequestDTO dto) {
        Usuario usuario = usuarioRepository.findByEmail(dto.getEmail())
                .orElseThrow(() -> new BusinessException("Credenciais inválidas: usuário não encontrado"));

        if (!usuario.getSenha().equals(dto.getSenha())) {
            throw new BusinessException("Credenciais inválidas: senha incorreta");
        }

        String fakeJwt = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9." +
                UUID.randomUUID().toString().replace("-", "") +
                ".fintech_token_signature";

        return LoginResponseDTO.builder()
                .token(fakeJwt)
                .tokenType("Bearer")
                .usuario(UsuarioDTO.fromEntity(usuario))
                .message("Autenticação realizada com sucesso!")
                .build();
    }
}
