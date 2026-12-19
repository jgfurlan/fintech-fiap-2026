package br.com.fiap.fintech.controller;

import br.com.fiap.fintech.security.RespostaDeErro;
import br.com.fiap.fintech.security.SessaoAtual;
import br.com.fiap.fintech.service.CategoriaService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(CategoriaController.class)
@Import(RespostaDeErro.class)
class InternalErrorTest {

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private CategoriaService categorias;

    // A sessão fica fora deste teste, que olha só o tratamento de erro.
    @MockitoBean
    private SessaoAtual sessao;

    @org.junit.jupiter.api.BeforeEach
    void logado() {
        when(sessao.usuarioId(org.mockito.ArgumentMatchers.any())).thenReturn(java.util.Optional.of(1L));
    }

    @Test
    void unexpectedFailureHidesTheExceptionMessage() throws Exception {
        when(categorias.listarTodas()).thenThrow(
                new IllegalStateException("ORA-00942: table or view \"T_FIN_CATEGORIA\" does not exist"));

        mvc.perform(get("/api/categorias"))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.detail").value("Ocorreu um erro interno no servidor"))
                .andExpect(content().string(not(containsString("ORA-00942"))));
    }

    @Test
    void unsupportedMethodStays405() throws Exception {
        mvc.perform(patch("/api/categorias").header(HttpHeaders.ORIGIN, "http://localhost:5173")
                .contentType(MediaType.APPLICATION_JSON)).andExpect(status().isMethodNotAllowed());
    }
}
