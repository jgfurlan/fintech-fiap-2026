package br.com.fiap.fintech;

import br.com.fiap.fintech.domain.model.Categoria;
import br.com.fiap.fintech.domain.model.TipoCategoria;
import br.com.fiap.fintech.domain.model.TipoTransacao;
import br.com.fiap.fintech.domain.model.Transacao;
import br.com.fiap.fintech.domain.model.Usuario;

import java.math.BigDecimal;
import java.time.LocalDate;

/** Dados sintéticos dos testes; diferentes dos seeds, para valer num banco já semeado. */
public final class Dados {

    private Dados() {
    }

    public static Usuario usuario() {
        return new Usuario("Marina Souza", "marina.souza@example.org", "senha2026",
                "111.222.333-44", "(11) 91234-5678", null);
    }

    public static Categoria categoria() {
        return new Categoria("Saúde", "Farmácia e consultas", "heart",
                new BigDecimal("400.00"), TipoCategoria.DESPESA);
    }

    public static Transacao despesa(Usuario usuario, Categoria categoria, String valor, LocalDate data) {
        return new Transacao("Farmácia do bairro", new BigDecimal(valor), data,
                TipoTransacao.DESPESA, usuario, categoria, null);
    }
}
