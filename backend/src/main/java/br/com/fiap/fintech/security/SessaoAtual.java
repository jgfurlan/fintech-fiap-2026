package br.com.fiap.fintech.security;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import org.springframework.stereotype.Component;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

/** Guarda e confere o usuário da HttpSession. Nenhuma tela ou rota recebe o id do usuário de fora. */
@Component
public class SessaoAtual {

    /** Atributo do pedido onde o interceptor deixa o id do usuário da sessão. */
    public static final String USUARIO_ID = "fintech.usuarioId";

    private static final String NA_SESSAO_USUARIO = "fintech.usuarioId";
    private static final String NA_SESSAO_INICIO = "fintech.inicio";
    private static final String NA_SESSAO_GERACAO = "fintech.geracao";

    public static final Duration INATIVIDADE = Duration.ofMinutes(30);
    public static final Duration DURACAO_MAXIMA = Duration.ofHours(8);

    private final Clock relogio;
    // Cada troca de senha avança a geração do usuário; sessões de uma geração antiga deixam de valer.
    private final ConcurrentHashMap<Long, AtomicLong> geracoes = new ConcurrentHashMap<>();

    public SessaoAtual(Clock relogio) {
        this.relogio = relogio;
    }

    /** Abre uma sessão nova para o usuário. O id antigo, se houver, é descartado: não há fixação de sessão. */
    public void abrir(HttpServletRequest pedido, Long usuarioId) {
        HttpSession antiga = pedido.getSession(false);
        if (antiga != null) {
            antiga.invalidate();
        }
        HttpSession sessao = pedido.getSession(true);
        sessao.setMaxInactiveInterval((int) INATIVIDADE.toSeconds());
        marcar(sessao, usuarioId);
    }

    public void encerrar(HttpServletRequest pedido) {
        HttpSession sessao = pedido.getSession(false);
        if (sessao != null) {
            sessao.invalidate();
        }
    }

    /**
     * Depois de trocar ou redefinir a senha: as outras sessões do usuário deixam de valer e a atual,
     * quando há uma, ganha um id novo.
     */
    public void encerrarOutrasSessoes(HttpServletRequest pedido, Long usuarioId) {
        geracoes.computeIfAbsent(usuarioId, id -> new AtomicLong()).incrementAndGet();
        if (pedido.getSession(false) != null) {
            abrir(pedido, usuarioId);
        }
    }

    /**
     * Depois de redefinir a senha por link: todas as sessões do usuário deixam de valer e a do pedido,
     * qualquer que seja o dono, é encerrada. Quem redefine ainda precisa entrar com a senha nova.
     */
    public void encerrarTodasAsSessoes(HttpServletRequest pedido, Long usuarioId) {
        geracoes.computeIfAbsent(usuarioId, id -> new AtomicLong()).incrementAndGet();
        encerrar(pedido);
    }

    /** O usuário da sessão do pedido, se ela existe e ainda vale. */
    public Optional<Long> usuarioId(HttpServletRequest pedido) {
        HttpSession sessao = pedido.getSession(false);
        if (sessao == null) {
            return Optional.empty();
        }
        try {
            Long usuarioId = (Long) sessao.getAttribute(NA_SESSAO_USUARIO);
            Instant inicio = (Instant) sessao.getAttribute(NA_SESSAO_INICIO);
            Long geracao = (Long) sessao.getAttribute(NA_SESSAO_GERACAO);
            boolean vale = usuarioId != null && inicio != null && geracao != null
                    && relogio.instant().isBefore(inicio.plus(DURACAO_MAXIMA))
                    && geracao == geracaoAtual(usuarioId);
            if (!vale) {
                sessao.invalidate();
                return Optional.empty();
            }
            return Optional.of(usuarioId);
        } catch (IllegalStateException jaInvalidada) {
            return Optional.empty();
        }
    }

    private void marcar(HttpSession sessao, Long usuarioId) {
        sessao.setAttribute(NA_SESSAO_USUARIO, usuarioId);
        sessao.setAttribute(NA_SESSAO_INICIO, relogio.instant());
        sessao.setAttribute(NA_SESSAO_GERACAO, geracaoAtual(usuarioId));
    }

    private long geracaoAtual(Long usuarioId) {
        AtomicLong geracao = geracoes.get(usuarioId);
        return geracao == null ? 0 : geracao.get();
    }
}
