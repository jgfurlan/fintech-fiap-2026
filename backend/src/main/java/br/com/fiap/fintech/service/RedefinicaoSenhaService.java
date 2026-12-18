package br.com.fiap.fintech.service;

import br.com.fiap.fintech.domain.model.Usuario;
import br.com.fiap.fintech.dto.RedefinirSenhaDTO;
import br.com.fiap.fintech.exception.BusinessException;
import br.com.fiap.fintech.repository.UsuarioRepository;
import br.com.fiap.fintech.security.LimiteDeTentativas;
import br.com.fiap.fintech.security.SenhaHash;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Relembrar senha. Não há serviço de e-mail: o link sai no log do backend. O token é de uso único,
 * vale 30 minutos e fica na memória só como SHA-256, então um dump do heap não entrega links
 * utilizáveis. Reiniciar o backend invalida os links pendentes.
 */
@Service
public class RedefinicaoSenhaService {

    public static final Duration VALIDADE = Duration.ofMinutes(30);
    public static final String LINK_INVALIDO = "O link é inválido ou expirou. Peça um novo.";

    private static final Logger log = LoggerFactory.getLogger(RedefinicaoSenhaService.class);

    private record Pendente(Long usuarioId, Instant expiraEm) {
    }

    private final UsuarioRepository usuarioRepository;
    private final SenhaHash senhaHash;
    private final AutenticacaoService autenticacaoService;
    private final UsuarioService usuarioService;
    private final Clock relogio;
    private final String origemDoFront;
    private final LimiteDeTentativas limiteDePedidos;
    private final SecureRandom aleatorio = new SecureRandom();
    private final ConcurrentHashMap<String, Pendente> pendentes = new ConcurrentHashMap<>();

    public RedefinicaoSenhaService(UsuarioRepository usuarioRepository, SenhaHash senhaHash,
            AutenticacaoService autenticacaoService, UsuarioService usuarioService, Clock relogio,
            @Value("${fintech.origem-do-front}") String origemDoFront,
            @Value("${fintech.limite.tentativas:5}") int maximoDePedidos,
            @Value("${fintech.limite.janela:15m}") Duration janela) {
        this.usuarioRepository = usuarioRepository;
        this.senhaHash = senhaHash;
        this.autenticacaoService = autenticacaoService;
        this.usuarioService = usuarioService;
        this.relogio = relogio;
        this.origemDoFront = origemDoFront;
        this.limiteDePedidos = new LimiteDeTentativas(maximoDePedidos, janela, relogio);
    }

    /** Resposta igual para e-mail conhecido e desconhecido; só o log do servidor muda. */
    @Transactional(readOnly = true)
    public void solicitar(String emailInformado) {
        String email = UsuarioService.normalizarEmail(emailInformado);
        if (limiteDePedidos.reservar(email).isPresent()) {
            return;
        }
        Optional<Usuario> usuario = usuarioRepository.findByEmail(email);
        if (usuario.isEmpty()) {
            return;
        }
        Long usuarioId = usuario.get().getId();
        pendentes.values().removeIf(p -> p.usuarioId().equals(usuarioId) || !p.expiraEm().isAfter(relogio.instant()));
        byte[] bytes = new byte[32];
        aleatorio.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        pendentes.put(resumir(token), new Pendente(usuarioId, relogio.instant().plus(VALIDADE)));
        log.info("Link para redefinir a senha de {} (vale {} minutos, uso único): {}/redefinir-senha?token={}",
                mascarar(email), VALIDADE.toMinutes(), origemDoFront, token);
    }

    /** Devolve o usuário que trocou a senha, para o controller encerrar as sessões dele. */
    @Transactional
    public Long redefinir(RedefinirSenhaDTO dto) {
        // remove antes de conferir: um token só tem uma chance, mesmo sob dois pedidos ao mesmo tempo
        Pendente pendente = pendentes.remove(resumir(dto.token()));
        if (pendente == null || !pendente.expiraEm().isAfter(relogio.instant())) {
            throw new BusinessException(LINK_INVALIDO);
        }
        Usuario usuario = usuarioRepository.findById(pendente.usuarioId())
                .orElseThrow(() -> new BusinessException(LINK_INVALIDO));
        usuario.setSenha(senhaHash.gerar(dto.novaSenha()));
        usuarioRepository.save(usuario);
        // Quem esqueceu a senha costuma já ter errado a antiga; o link prova a posse da conta.
        autenticacaoService.liberar(usuario.getEmail());
        usuarioService.liberarSenhaAtual(usuario.getId());
        return usuario.getId();
    }

    private static String resumir(String token) {
        try {
            return HexFormat.of().formatHex(
                    MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    private static String mascarar(String email) {
        int arroba = email.indexOf('@');
        return arroba <= 1 ? "***" + email.substring(Math.max(arroba, 0)) : email.charAt(0) + "***" + email.substring(arroba);
    }
}
