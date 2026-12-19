package br.com.fiap.fintech.security;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.InvalidMediaTypeException;
import org.springframework.http.MediaType;
import org.springframework.web.servlet.HandlerInterceptor;

import java.util.Set;

/**
 * Defesa contra CSRF sem token: todo pedido que muda estado precisa vir da origem do front e em JSON.
 * Um formulário de outro site não escolhe o Content-Type nem esconde o Origin, e um fetch de outro
 * site com JSON depende de um preflight que o CORS só libera para o front.
 */
public class DefesaCsrfInterceptor implements HandlerInterceptor {

    private static final Set<String> METODOS_QUE_MUDAM_ESTADO = Set.of("POST", "PUT", "PATCH", "DELETE");

    private final Set<String> origensPermitidas;
    private final RespostaDeErro erro;

    public DefesaCsrfInterceptor(Set<String> origensPermitidas, RespostaDeErro erro) {
        this.origensPermitidas = origensPermitidas;
        this.erro = erro;
    }

    @Override
    public boolean preHandle(HttpServletRequest pedido, HttpServletResponse resposta, Object handler)
            throws Exception {
        if (!METODOS_QUE_MUDAM_ESTADO.contains(pedido.getMethod())) {
            return true;
        }
        String origem = pedido.getHeader(HttpHeaders.ORIGIN);
        if (origem == null || !origensPermitidas.contains(origem)) {
            erro.escrever(resposta, HttpStatus.FORBIDDEN, "Origem não permitida.");
            return false;
        }
        if (!ehJson(pedido.getContentType())) {
            erro.escrever(resposta, HttpStatus.UNSUPPORTED_MEDIA_TYPE, "O pedido precisa ser application/json.");
            return false;
        }
        return true;
    }

    private static boolean ehJson(String contentType) {
        if (contentType == null) {
            return false;
        }
        try {
            return MediaType.APPLICATION_JSON.isCompatibleWith(MediaType.parseMediaType(contentType));
        } catch (InvalidMediaTypeException invalido) {
            return false;
        }
    }
}
