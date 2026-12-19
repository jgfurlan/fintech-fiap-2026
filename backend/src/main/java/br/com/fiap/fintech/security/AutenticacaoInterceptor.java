package br.com.fiap.fintech.security;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.web.servlet.HandlerInterceptor;

import java.util.Optional;

/** Exige uma sessão válida e deixa o id do usuário no pedido; é o único lugar de onde os controllers o leem. */
public class AutenticacaoInterceptor implements HandlerInterceptor {

    private final SessaoAtual sessao;
    private final RespostaDeErro erro;

    public AutenticacaoInterceptor(SessaoAtual sessao, RespostaDeErro erro) {
        this.sessao = sessao;
        this.erro = erro;
    }

    @Override
    public boolean preHandle(HttpServletRequest pedido, HttpServletResponse resposta, Object handler)
            throws Exception {
        if ("OPTIONS".equals(pedido.getMethod())) {
            return true;
        }
        Optional<Long> usuarioId = sessao.usuarioId(pedido);
        if (usuarioId.isEmpty()) {
            erro.escrever(resposta, HttpStatus.UNAUTHORIZED, "Entre na sua conta para continuar.");
            return false;
        }
        pedido.setAttribute(SessaoAtual.USUARIO_ID, usuarioId.get());
        return true;
    }
}
