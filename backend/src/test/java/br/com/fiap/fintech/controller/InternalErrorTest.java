package br.com.fiap.fintech.controller;

import br.com.fiap.fintech.service.CategoriaService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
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

// Intenção: erro 500 genérico, sem a mensagem interna da exceção.
@WebMvcTest(CategoriaController.class)
class InternalErrorTest {

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private CategoriaService categorias;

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
        mvc.perform(patch("/api/categorias")).andExpect(status().isMethodNotAllowed());
    }
}
