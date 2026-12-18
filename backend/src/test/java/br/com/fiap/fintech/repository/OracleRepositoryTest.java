package br.com.fiap.fintech.repository;

import br.com.fiap.fintech.Dados;
import br.com.fiap.fintech.domain.model.Categoria;
import br.com.fiap.fintech.domain.model.TipoCategoria;
import br.com.fiap.fintech.domain.model.Transacao;
import br.com.fiap.fintech.domain.model.Usuario;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.dao.DataIntegrityViolationException;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

// Intenção: os repositórios e o DDL de db/ funcionam na Oracle de verdade.
@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
class OracleRepositoryTest {

    @Autowired
    private TestEntityManager em;
    @Autowired
    private UsuarioRepository usuarios;
    @Autowired
    private CategoriaRepository categorias;
    @Autowired
    private TransacaoRepository transacoes;

    @Test
    void transactionsOfAUserComeNewestFirstWithAllMoneyDigits() {
        Usuario usuario = usuarios.save(Dados.usuario());
        Categoria categoria = categorias.save(Dados.categoria());
        transacoes.save(Dados.despesa(usuario, categoria, "9999999999999.99", LocalDate.of(2026, 11, 2)));
        transacoes.save(Dados.despesa(usuario, categoria, "15", LocalDate.of(2026, 12, 2)));
        em.flush();
        em.clear();

        assertThat(transacoes.findByUsuarioIdOrderByDataDesc(usuario.getId()))
                .extracting(Transacao::getValor)
                .containsExactly(new BigDecimal("15.00"), new BigDecimal("9999999999999.99"));
    }

    @Test
    void findsByTypeAndByNameIgnoringCase() {
        Categoria saude = categorias.saveAndFlush(Dados.categoria());

        assertThat(categorias.findByTipo(TipoCategoria.DESPESA)).contains(saude);
        assertThat(categorias.existsByNomeIgnoreCase("SAÚDE")).isTrue();
    }

    @Test
    void emailIsUnique() {
        usuarios.saveAndFlush(Dados.usuario());
        Usuario repetido = new Usuario("Outra Pessoa", "marina.souza@example.org", "senha2026",
                "999.888.777-66", null, null);

        assertThatThrownBy(() -> usuarios.saveAndFlush(repetido))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void deletingAUserDeletesTheirTransactions() {
        Usuario usuario = usuarios.save(Dados.usuario());
        Categoria categoria = categorias.save(Dados.categoria());
        Long id = transacoes.save(Dados.despesa(usuario, categoria, "86.90", LocalDate.of(2026, 12, 1))).getId();
        em.flush();
        em.clear();

        usuarios.deleteById(usuario.getId());
        em.flush();
        em.clear();

        assertThat(transacoes.findById(id)).isEmpty();
    }
}
