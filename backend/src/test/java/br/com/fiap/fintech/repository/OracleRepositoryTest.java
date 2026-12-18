package br.com.fiap.fintech.repository;

import br.com.fiap.fintech.Dados;
import br.com.fiap.fintech.domain.model.Categoria;
import br.com.fiap.fintech.domain.model.TipoCategoria;
import br.com.fiap.fintech.domain.model.Transacao;
import br.com.fiap.fintech.domain.model.Usuario;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.dao.DataIntegrityViolationException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@DataJpaTest
@ExtendWith(OutputCaptureExtension.class)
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
    @SuppressWarnings("unchecked")
    void moneyColumnsAreNumber15With2Decimals() {
        List<Object[]> colunas = em.getEntityManager().createNativeQuery("""
                SELECT column_name, data_precision, data_scale FROM user_tab_columns
                WHERE table_name IN ('T_FIN_CATEGORIA', 'T_FIN_TRANSACAO') AND column_name LIKE 'VL\\_%' ESCAPE '\\'
                ORDER BY column_name""").getResultList();

        assertThat(colunas)
                .extracting(c -> c[0] + " " + c[1] + "," + c[2])
                .containsExactly("VL_LIMITE_MENSAL 15,2", "VL_TRANSACAO 15,2");
    }

    @Test
    void bothForeignKeysAreIndexed() {
        List<Object> primeirasColunas = em.getEntityManager().createNativeQuery("""
                SELECT column_name FROM user_ind_columns
                WHERE table_name = 'T_FIN_TRANSACAO' AND column_position = 1""").getResultList();

        assertThat(primeirasColunas).contains("ID_USUARIO", "ID_CATEGORIA");
    }

    @Test
    void emailIsUnique(CapturedOutput log) {
        usuarios.saveAndFlush(Dados.usuario());
        Usuario repetido = new Usuario("Outra Pessoa", "marina.souza@example.org", "senha2026",
                "999.888.777-66", null, null);

        assertThatThrownBy(() -> usuarios.saveAndFlush(repetido))
                .isInstanceOf(DataIntegrityViolationException.class);
        assertThat(log).doesNotContain("marina.souza@example.org");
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
