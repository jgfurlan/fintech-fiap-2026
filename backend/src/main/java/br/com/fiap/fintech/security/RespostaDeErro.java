package br.com.fiap.fintech.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;
import org.springframework.stereotype.Component;

import java.io.IOException;

/** Erro no formato ProblemDetail para os interceptores, que respondem antes de existir um controller. */
@Component
public class RespostaDeErro {

    private final ObjectMapper json;

    public RespostaDeErro(ObjectMapper json) {
        this.json = json;
    }

    public void escrever(HttpServletResponse resposta, HttpStatus status, String detalhe) throws IOException {
        resposta.setStatus(status.value());
        resposta.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
        resposta.setCharacterEncoding("UTF-8");
        json.writeValue(resposta.getOutputStream(), ProblemDetail.forStatusAndDetail(status, detalhe));
    }
}
