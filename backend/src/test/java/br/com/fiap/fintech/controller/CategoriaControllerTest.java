package br.com.fiap.fintech.controller;

import br.com.fiap.fintech.Dados;
import br.com.fiap.fintech.domain.model.Categoria;
import br.com.fiap.fintech.domain.model.Transacao;
import br.com.fiap.fintech.domain.model.Usuario;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class CategoriaControllerTest extends ControllerTest {

    private Usuario dono;

    @BeforeEach
    void entrar() throws Exception {
        dono = usuarios.save(Dados.usuario("categorias@example.org"));
        sessao = entrar(dono);
    }

    @Test
    void withoutLoginTheCatalogueIs401() throws Exception {
        sessao = null;
        executar(get("/api/categorias")).andExpect(status().isUnauthorized());
        executar(json(post("/api/categorias"), SAUDE)).andExpect(status().isUnauthorized());
    }

    private static final String SAUDE =
            "{\"nome\":\"Saúde\",\"limiteMensal\":350.125,\"tipo\":\"DESPESA\"}";

    @Test
    void createsWith201AndRoundsMoneyHalfEven() throws Exception {
        executar(json(post("/api/categorias"), SAUDE))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.limiteMensal").value(350.12));
    }

    @Test
    void readsAndUpdatesWith200() throws Exception {
        Long id = categorias.save(Dados.categoria()).getId();

        executar(get("/api/categorias/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Saúde"));
        executar(get("/api/categorias/tipo/DESPESA"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id == " + id + ")]").isNotEmpty());
        executar(json(put("/api/categorias/{id}", id), "{\"nome\":\"Bem-estar\",\"tipo\":\"DESPESA\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Bem-estar"));
    }

    @Test
    void deletesWith204() throws Exception {
        Long id = categorias.save(Dados.categoria()).getId();

        executar(mudanca(delete("/api/categorias/{id}", id))).andExpect(status().isNoContent());
        executar(get("/api/categorias/{id}", id)).andExpect(status().isNotFound());
    }

    @Test
    void invalidBodyIs400WithTheFieldErrors() throws Exception {
        executar(json(post("/api/categorias"), "{\"nome\":\"a\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.nome").value("O nome da categoria deve ter entre 2 e 60 caracteres"))
                .andExpect(jsonPath("$.errors.tipo").exists());
    }

    @Test
    void limitBelowTheColumnRangeIs400() throws Exception {
        executar(json(post("/api/categorias"),
                        "{\"nome\":\"Viagem\",\"limiteMensal\":-10000000000000,\"tipo\":\"DESPESA\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.limiteMensal").value("O limite mensal é pequeno demais"));
    }

    @Test
    void unknownTypeInThePathIs400() throws Exception {
        executar(get("/api/categorias/tipo/OUTRO")).andExpect(status().isBadRequest());
    }

    @Test
    void missingCategoryIs404AsProblemDetail() throws Exception {
        executar(get("/api/categorias/{id}", 999_999_999L))
                .andExpect(status().isNotFound())
                .andExpect(content().contentType("application/problem+json"))
                .andExpect(jsonPath("$.detail").value("Categoria não encontrada com ID: 999999999"));
        executar(json(put("/api/categorias/{id}", 999_999_999L), SAUDE)).andExpect(status().isNotFound());
        executar(mudanca(delete("/api/categorias/{id}", 999_999_999L))).andExpect(status().isNotFound());
    }

    // Sem transação do teste: a violação da chave estrangeira só aparece no commit do service.
    @Test
    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    void deletingACategoryInUseIs409() throws Exception {
        Usuario usuario = usuarios.save(Dados.usuario("em.uso@example.org"));
        Categoria categoria = categorias.save(Dados.categoria());
        Transacao transacao = transacoes.save(Dados.despesa(usuario, categoria, "86.90", LocalDate.of(2026, 12, 1)));
        try {
            executar(mudanca(delete("/api/categorias/{id}", categoria.getId())))
                    .andExpect(status().isConflict())
                    .andExpect(jsonPath("$.detail")
                            .value("A operação conflita com um registro existente ou vinculado"));
        } finally {
            transacoes.deleteById(transacao.getId());
            categorias.deleteById(categoria.getId());
            usuarios.deleteById(usuario.getId());
            usuarios.deleteById(dono.getId());
        }
    }
}
