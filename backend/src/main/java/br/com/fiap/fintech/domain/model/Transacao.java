package br.com.fiap.fintech.domain.model;

import br.com.fiap.fintech.domain.Dinheiro;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/** Um lançamento: receita (sem categoria) ou gasto (com categoria e hora). */
@Entity
@Table(name = "T_FIN_TRANSACAO")
public class Transacao {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "sq_fin_transacao")
    @SequenceGenerator(name = "sq_fin_transacao", sequenceName = "SQ_FIN_TRANSACAO", allocationSize = 1)
    @Column(name = "id_transacao")
    private Long id;

    @Column(name = "ds_transacao", length = 150)
    private String descricao;

    @Column(name = "vl_transacao", nullable = false, precision = 15, scale = 2)
    private BigDecimal valor;

    @Column(name = "dt_transacao", nullable = false)
    private LocalDateTime data;

    @Enumerated(EnumType.STRING)
    @Column(name = "tp_transacao", nullable = false, length = 20, updatable = false)
    private TipoTransacao tipo;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_usuario", nullable = false, updatable = false)
    private Usuario usuario;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_categoria")
    private Categoria categoria;

    protected Transacao() {
    }

    public Transacao(String descricao, BigDecimal valor, LocalDateTime data, TipoTransacao tipo, Usuario usuario,
            Categoria categoria) {
        setDescricao(descricao);
        setValor(valor);
        setData(data);
        this.tipo = tipo;
        this.usuario = usuario;
        setCategoria(categoria);
    }

    public Long getId() {
        return id;
    }

    public String getDescricao() {
        return descricao;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }

    public BigDecimal getValor() {
        return Dinheiro.normalizar(valor);
    }

    public void setValor(BigDecimal valor) {
        this.valor = Dinheiro.normalizar(valor);
    }

    public LocalDateTime getData() {
        return data;
    }

    public void setData(LocalDateTime data) {
        this.data = data;
    }

    public TipoTransacao getTipo() {
        return tipo;
    }

    public Usuario getUsuario() {
        return usuario;
    }

    public Categoria getCategoria() {
        return categoria;
    }

    public void setCategoria(Categoria categoria) {
        this.categoria = categoria;
    }
}
