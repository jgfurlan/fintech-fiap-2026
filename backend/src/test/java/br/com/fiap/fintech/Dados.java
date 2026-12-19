package br.com.fiap.fintech;

import br.com.fiap.fintech.domain.model.Categoria;
import br.com.fiap.fintech.domain.model.Investimento;
import br.com.fiap.fintech.domain.model.Objetivo;
import br.com.fiap.fintech.domain.model.TipoInvestimento;
import br.com.fiap.fintech.domain.model.TipoCategoria;
import br.com.fiap.fintech.domain.model.TipoTransacao;
import br.com.fiap.fintech.domain.model.Transacao;
import br.com.fiap.fintech.domain.model.Usuario;

import br.com.fiap.fintech.security.SenhaHash;

import java.math.BigDecimal;
import java.time.LocalDate;

/** Dados sintéticos dos testes; diferentes dos seeds, para valer num banco já semeado. */
public final class Dados {

    private Dados() {
    }

    public static final String SENHA = "senha2026";
    // Um hash por execução, não por usuário: cada PBKDF2 de 600 mil iterações leva uma fração de segundo.
    private static final String HASH_DA_SENHA = new SenhaHash().gerar(SENHA);

    public static Usuario usuario() {
        return usuario("marina.souza@example.org");
    }

    /** E-mails distintos mantêm os limites de tentativas, que ficam na memória, longe de outros testes. */
    public static Usuario usuario(String email) {
        return new Usuario("Marina Souza", email, HASH_DA_SENHA, null);
    }

    public static Categoria categoria() {
        return new Categoria("Saúde", "Farmácia e consultas", "heart",
                new BigDecimal("400.00"), TipoCategoria.DESPESA);
    }

    public static Transacao despesa(Usuario usuario, Categoria categoria, String valor, LocalDate data) {
        return new Transacao("Farmácia do bairro", new BigDecimal(valor), data.atTime(14, 30),
                TipoTransacao.DESPESA, usuario, categoria);
    }

    public static Transacao receita(Usuario usuario, String valor, LocalDate data) {
        return new Transacao("Salário de dezembro", new BigDecimal(valor), data.atStartOfDay(),
                TipoTransacao.RECEITA, usuario, null);
    }

    public static Investimento investimento(Usuario usuario, String valor) {
        Investimento investimento = new Investimento(usuario);
        investimento.setTipo(TipoInvestimento.CDB);
        investimento.setNome("CDB liquidez diária");
        investimento.setInstituicao("Banco Exemplo");
        investimento.setValor(new BigDecimal(valor));
        investimento.setData(LocalDate.of(2026, 3, 10));
        return investimento;
    }

    public static Objetivo objetivo(Usuario usuario, String valor) {
        Objetivo objetivo = new Objetivo(usuario);
        objetivo.setNome("Reserva de emergência");
        objetivo.setValorNecessario(new BigDecimal(valor));
        objetivo.setDataAlvo(LocalDate.of(2027, 12, 1));
        return objetivo;
    }
}
