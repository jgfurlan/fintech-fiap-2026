package br.com.fiap.fintech.repository;

import br.com.fiap.fintech.Dados;
import br.com.fiap.fintech.domain.model.Categoria;
import br.com.fiap.fintech.domain.model.TipoCategoria;
import br.com.fiap.fintech.domain.model.TipoTransacao;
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
    @Autowired
    private InvestimentoRepository investimentos;
    @Autowired
    private ObjetivoRepository objetivos;

    @Test
    void transactionsOfAUserComeNewestFirstWithAllMoneyDigits() {
        Usuario usuario = usuarios.save(Dados.usuario());
        Categoria categoria = categorias.save(Dados.categoria());
        transacoes.save(Dados.despesa(usuario, categoria, "9999999999999.99", LocalDate.of(2026, 11, 2)));
        transacoes.save(Dados.despesa(usuario, categoria, "15", LocalDate.of(2026, 12, 2)));
        em.flush();
        em.clear();

        assertThat(transacoes.findByUsuarioIdAndTipoOrderByDataDescIdDesc(usuario.getId(), TipoTransacao.DESPESA))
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
                WHERE table_name LIKE 'T\\_FIN\\_%' ESCAPE '\\' AND column_name LIKE 'VL\\_%' ESCAPE '\\'
                ORDER BY column_name""").getResultList();

        assertThat(colunas)
                .extracting(c -> c[0] + " " + c[1] + "," + c[2])
                .containsExactly("VL_INVESTIMENTO 15,2", "VL_LIMITE_MENSAL 15,2", "VL_NECESSARIO 15,2",
                        "VL_TRANSACAO 15,2");
    }

    @Test
    void everyForeignKeyIsIndexed() {
        List<Object> indexadas = em.getEntityManager().createNativeQuery("""
                SELECT table_name || '.' || column_name FROM user_ind_columns
                WHERE table_name LIKE 'T\\_FIN\\_%' ESCAPE '\\' AND column_position = 1""").getResultList();

        assertThat(indexadas).contains("T_FIN_TRANSACAO.ID_USUARIO", "T_FIN_TRANSACAO.ID_CATEGORIA",
                "T_FIN_INVESTIMENTO.ID_USUARIO", "T_FIN_OBJETIVO.ID_USUARIO");
    }

    // Pedido (Quadro 5): o gasto guarda data e hora, e CPF e telefone deixam de existir.
    @Test
    void expensesKeepTheTimeAndTheUserTableHasNoCpfOrPhone() {
        List<Object> colunas = em.getEntityManager().createNativeQuery("""
                SELECT table_name || '.' || column_name || ' ' || data_type FROM user_tab_columns
                WHERE (table_name = 'T_FIN_TRANSACAO' AND column_name = 'DT_TRANSACAO')
                   OR (table_name = 'T_FIN_USUARIO' AND column_name IN ('NR_CPF', 'NR_TELEFONE'))""").getResultList();

        assertThat(colunas).containsExactly("T_FIN_TRANSACAO.DT_TRANSACAO TIMESTAMP(0)");
    }

    // Pedido (Quadro 5): a receita não tem categoria; o banco recusa uma que traga.
    @Test
    void anIncomeWithACategoryIsRefusedByTheDatabase() {
        Usuario usuario = usuarios.save(Dados.usuario());
        Categoria categoria = categorias.save(Dados.categoria());
        Transacao receita = new Transacao("Bônus", new BigDecimal("100.00"), LocalDate.of(2026, 12, 1).atStartOfDay(),
                TipoTransacao.RECEITA, usuario, categoria);

        assertThatThrownBy(() -> transacoes.saveAndFlush(receita)).isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void emailIsUnique(CapturedOutput log) {
        usuarios.saveAndFlush(Dados.usuario());
        Usuario repetido = Dados.usuario();

        assertThatThrownBy(() -> usuarios.saveAndFlush(repetido))
                .isInstanceOf(DataIntegrityViolationException.class);
        assertThat(log).doesNotContain("marina.souza@example.org");
    }

    @Test
    void deletingAUserDeletesEverythingTheyRecorded() {
        Usuario usuario = usuarios.save(Dados.usuario());
        Categoria categoria = categorias.save(Dados.categoria());
        Long id = transacoes.save(Dados.despesa(usuario, categoria, "86.90", LocalDate.of(2026, 12, 1))).getId();
        Long investimento = investimentos.save(Dados.investimento(usuario, "1000.00")).getId();
        Long objetivo = objetivos.save(Dados.objetivo(usuario, "18000.00")).getId();
        em.flush();
        em.clear();

        usuarios.deleteById(usuario.getId());
        em.flush();
        em.clear();

        assertThat(transacoes.findById(id)).isEmpty();
        assertThat(investimentos.findById(investimento)).isEmpty();
        assertThat(objetivos.findById(objetivo)).isEmpty();
    }
}
