package br.com.fiap.fintech.service;

import br.com.fiap.fintech.domain.model.Usuario;
import br.com.fiap.fintech.dto.LoginRequestDTO;
import br.com.fiap.fintech.dto.LoginResponseDTO;
import br.com.fiap.fintech.dto.UsuarioCreateDTO;
import br.com.fiap.fintech.dto.UsuarioDTO;
import br.com.fiap.fintech.exception.BusinessException;
import br.com.fiap.fintech.exception.ResourceNotFoundException;
import br.com.fiap.fintech.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;

    public UsuarioService(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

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
        if (usuarioRepository.existsByEmail(dto.email())) {
            throw new BusinessException("Já existe um usuário cadastrado com o email: " + dto.email());
        }
        if (usuarioRepository.existsByCpf(dto.cpf())) {
            throw new BusinessException("Já existe um usuário cadastrado com o CPF: " + dto.cpf());
        }

        Usuario usuario = new Usuario(dto.nome(), dto.email(), dto.senha(), dto.cpf(), dto.telefone(), null);

        Usuario salvo = usuarioRepository.save(usuario);
        return UsuarioDTO.fromEntity(salvo);
    }

    @Transactional
    public UsuarioDTO atualizar(Long id, UsuarioCreateDTO dto) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado com ID: " + id));

        if (!usuario.getEmail().equalsIgnoreCase(dto.email()) && usuarioRepository.existsByEmail(dto.email())) {
            throw new BusinessException("Já existe outro usuário cadastrado com o email: " + dto.email());
        }
        if (!usuario.getCpf().equalsIgnoreCase(dto.cpf()) && usuarioRepository.existsByCpf(dto.cpf())) {
            throw new BusinessException("Já existe outro usuário cadastrado com o CPF: " + dto.cpf());
        }

        usuario.setNome(dto.nome());
        usuario.setEmail(dto.email());
        if (dto.senha() != null && !dto.senha().isBlank()) {
            usuario.setSenha(dto.senha());
        }
        usuario.setCpf(dto.cpf());
        usuario.setTelefone(dto.telefone());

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
        Usuario usuario = usuarioRepository.findByEmail(dto.email())
                .orElseThrow(() -> new BusinessException("Credenciais inválidas: usuário não encontrado"));

        if (!usuario.getSenha().equals(dto.senha())) {
            throw new BusinessException("Credenciais inválidas: senha incorreta");
        }

        String fakeJwt = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9." +
                UUID.randomUUID().toString().replace("-", "") +
                ".fintech_token_signature";

        return new LoginResponseDTO(fakeJwt, "Bearer", UsuarioDTO.fromEntity(usuario),
                "Autenticação realizada com sucesso!");
    }
}
