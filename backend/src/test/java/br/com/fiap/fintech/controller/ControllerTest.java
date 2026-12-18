package br.com.fiap.fintech.controller;

import br.com.fiap.fintech.repository.CategoriaRepository;
import br.com.fiap.fintech.repository.TransacaoRepository;
import br.com.fiap.fintech.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;

// Intenção: CRUD REST com o status HTTP certo (200, 201, 204, 400, 404) e erros em ProblemDetail.
// Cada teste roda numa transação desfeita no fim.
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
abstract class ControllerTest {

    @Autowired
    MockMvc mvc;

    @Autowired
    UsuarioRepository usuarios;

    @Autowired
    CategoriaRepository categorias;

    @Autowired
    TransacaoRepository transacoes;

    static MockHttpServletRequestBuilder json(MockHttpServletRequestBuilder request, String body) {
        return request.contentType(MediaType.APPLICATION_JSON).content(body);
    }
}
