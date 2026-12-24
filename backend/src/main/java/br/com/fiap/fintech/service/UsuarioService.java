package br.com.fiap.fintech.service;

import br.com.fiap.fintech.domain.model.Usuario;
import br.com.fiap.fintech.dto.AlterarSenhaDTO;
import br.com.fiap.fintech.dto.AtualizarPerfilDTO;
import br.com.fiap.fintech.dto.CadastroDTO;
import br.com.fiap.fintech.dto.UsuarioDTO;
import br.com.fiap.fintech.exception.ConflitoException;
import br.com.fiap.fintech.exception.CredenciaisInvalidasException;
import br.com.fiap.fintech.exception.ResourceNotFoundException;
import br.com.fiap.fintech.exception.TentativasExcedidasException;
import br.com.fiap.fintech.repository.UsuarioRepository;
import br.com.fiap.fintech.security.LimiteDeTentativas;
import br.com.fiap.fintech.security.SenhaHash;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Duration;
import java.util.Locale;

/** Cadastro e dados do próprio usuário. Todo método recebe o id da sessão, nunca um id de fora. */
@Service
public class UsuarioService {

    static final String CONTA_NAO_CRIADA =
            "Não foi possível criar a conta com esses dados. Se você já tem cadastro, entre ou use \"Esqueci minha senha\".";

    private final UsuarioRepository usuarioRepository;
    private final SenhaHash senhaHash;
    private final LimiteDeTentativas limiteDaSenhaAtual;

    public UsuarioService(UsuarioRepository usuarioRepository, SenhaHash senhaHash, Clock relogio,
            @Value("${fintech.limite.tentativas:5}") int maximoDeTentativas,
            @Value("${fintech.limite.janela:15m}") Duration janela) {
        this.usuarioRepository = usuarioRepository;
        this.senhaHash = senhaHash;
        this.limiteDaSenhaAtual = new LimiteDeTentativas(maximoDeTentativas, janela, relogio);
    }

    public static String normalizarEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    @Transactional
    public UsuarioDTO cadastrar(CadastroDTO dto) {
        String email = normalizarEmail(dto.email());
        if (usuarioRepository.existsByEmail(email)) {
            throw new ConflitoException(CONTA_NAO_CRIADA);
        }
        Usuario usuario = new Usuario(dto.nome().trim(), email, senhaHash.gerar(dto.senha()), null);
        return UsuarioDTO.fromEntity(usuarioRepository.save(usuario));
    }

    @Transactional(readOnly = true)
    public UsuarioDTO perfil(Long usuarioId) {
        return UsuarioDTO.fromEntity(buscar(usuarioId));
    }

    @Transactional
    public UsuarioDTO atualizarPerfil(Long usuarioId, AtualizarPerfilDTO dto) {
        Usuario usuario = buscar(usuarioId);
        String email = normalizarEmail(dto.email());
        if (!usuario.getEmail().equals(email) && usuarioRepository.existsByEmail(email)) {
            throw new ConflitoException("Esse e-mail não pode ser usado.");
        }
        usuario.setNome(dto.nome().trim());
        usuario.setEmail(email);
        usuario.setNascimento(dto.nascimento());
        usuario.setGenero(dto.genero());
        return UsuarioDTO.fromEntity(usuarioRepository.save(usuario));
    }

    /** Confere a senha atual (com limite de tentativas, como no login) e grava o hash da nova. */
    @Transactional
    public void alterarSenha(Long usuarioId, AlterarSenhaDTO dto) {
        String chave = usuarioId.toString();
        limiteDaSenhaAtual.reservar(chave).ifPresent(espera -> {
            throw new TentativasExcedidasException(espera);
        });
        Usuario usuario = buscar(usuarioId);
        if (!senhaHash.confere(dto.senhaAtual(), usuario.getSenha())) {
            throw new CredenciaisInvalidasException("A senha atual está incorreta.");
        }
        limiteDaSenhaAtual.limpar(chave);
        usuario.setSenha(senhaHash.gerar(dto.novaSenha()));
        usuarioRepository.save(usuario);
    }

    public void liberarSenhaAtual(Long usuarioId) {
        limiteDaSenhaAtual.limpar(usuarioId.toString());
    }

    private Usuario buscar(Long usuarioId) {
        return usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado"));
    }
}
