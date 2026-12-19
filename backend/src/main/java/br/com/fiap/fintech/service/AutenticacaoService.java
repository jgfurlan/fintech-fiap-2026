package br.com.fiap.fintech.service;

import br.com.fiap.fintech.domain.model.Usuario;
import br.com.fiap.fintech.dto.LoginRequestDTO;
import br.com.fiap.fintech.exception.CredenciaisInvalidasException;
import br.com.fiap.fintech.exception.TentativasExcedidasException;
import br.com.fiap.fintech.repository.UsuarioRepository;
import br.com.fiap.fintech.security.LimiteDeTentativas;
import br.com.fiap.fintech.security.SenhaHash;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Duration;
import java.util.Optional;

@Service
public class AutenticacaoService {

    /** Uma mensagem só: quem erra não descobre se o e-mail existe. */
    public static final String MENSAGEM = "E-mail ou senha incorretos.";

    private final UsuarioRepository usuarioRepository;
    private final SenhaHash senhaHash;
    private final LimiteDeTentativas limite;

    public AutenticacaoService(UsuarioRepository usuarioRepository, SenhaHash senhaHash, Clock relogio,
            @Value("${fintech.limite.tentativas:5}") int maximoDeTentativas,
            @Value("${fintech.limite.janela:15m}") Duration janela) {
        this.usuarioRepository = usuarioRepository;
        this.senhaHash = senhaHash;
        this.limite = new LimiteDeTentativas(maximoDeTentativas, janela, relogio);
    }

    /** Devolve o acesso a quem provou ser dono da conta por outro caminho, como o link de nova senha. */
    public void liberar(String email) {
        limite.limpar(email);
    }

    @Transactional(readOnly = true)
    public Usuario autenticar(LoginRequestDTO dto) {
        String email = UsuarioService.normalizarEmail(dto.email());
        // A tentativa é contada antes da conferência, então pedidos paralelos não furam o limite. Durante o
        // bloqueio nem a senha certa entra: o atacante não descobre o acerto pelo limite.
        limite.reservar(email).ifPresent(espera -> {
            throw new TentativasExcedidasException(espera);
        });
        Optional<Usuario> usuario = usuarioRepository.findByEmail(email);
        boolean confere;
        if (usuario.isPresent()) {
            confere = senhaHash.confere(dto.senha(), usuario.get().getSenha());
        } else {
            senhaHash.gastarTempo(dto.senha());
            confere = false;
        }
        if (!confere) {
            throw new CredenciaisInvalidasException(MENSAGEM);
        }
        limite.limpar(email);
        return usuario.get();
    }
}
