package br.com.fiap.fintech.controller;

import br.com.fiap.fintech.Dados;
import br.com.fiap.fintech.MutableClock;
import br.com.fiap.fintech.RelogioDeTeste;
import br.com.fiap.fintech.domain.model.Usuario;
import br.com.fiap.fintech.repository.CategoriaRepository;
import br.com.fiap.fintech.repository.InvestimentoRepository;
import br.com.fiap.fintech.repository.ObjetivoRepository;
import br.com.fiap.fintech.repository.TransacaoRepository;
import br.com.fiap.fintech.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Import(RelogioDeTeste.class)
@Transactional
abstract class ControllerTest {

    static final String FRONT = "http://localhost:5173";

    @Autowired
    MockMvc mvc;

    @Autowired
    UsuarioRepository usuarios;

    @Autowired
    CategoriaRepository categorias;

    @Autowired
    TransacaoRepository transacoes;

    @Autowired
    InvestimentoRepository investimentos;

    @Autowired
    ObjetivoRepository objetivos;

    @Autowired
    MutableClock relogio;

    /** Sessão de quem está logado no teste; os testes de login e de isolamento criam as próprias. */
    MockHttpSession sessao;

    ResultActions executar(MockHttpServletRequestBuilder pedido) throws Exception {
        return mvc.perform(sessao == null ? pedido : pedido.session(sessao));
    }

    /** Pedido que muda estado, como o front o envia: com a origem dele e em JSON. */
    static MockHttpServletRequestBuilder json(MockHttpServletRequestBuilder request, String body) {
        return mudanca(request).content(body);
    }

    static MockHttpServletRequestBuilder mudanca(MockHttpServletRequestBuilder request) {
        return request.header(HttpHeaders.ORIGIN, FRONT).contentType(MediaType.APPLICATION_JSON);
    }

    /** Entra pelo login de verdade e devolve a sessão que o servidor abriu. */
    MockHttpSession entrar(Usuario usuario) throws Exception {
        return (MockHttpSession) mvc.perform(json(post("/api/auth/login"),
                        "{\"email\":\"%s\",\"senha\":\"%s\"}".formatted(usuario.getEmail(), Dados.SENHA)))
                .andExpect(status().isOk())
                .andReturn().getRequest().getSession(false);
    }
}
