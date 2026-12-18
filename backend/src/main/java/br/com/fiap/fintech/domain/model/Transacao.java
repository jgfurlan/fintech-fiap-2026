package br.com.fiap.fintech.domain.model;

import br.com.fiap.fintech.domain.Dinheiro;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "T_FIN_TRANSACAO")
public class Transacao {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "sq_transacao")
    @SequenceGenerator(name = "sq_transacao", sequenceName = "SQ_FIN_TRANSACAO", allocationSize = 1)
    @Column(name = "id_transacao")
    private Long id;

    @Column(name = "ds_transacao", nullable = false, length = 150)
    private String descricao;

    @Column(name = "vl_transacao", nullable = false, precision = 15, scale = 2)
    private BigDecimal valor;

    @Column(name = "dt_transacao", nullable = false)
    private LocalDate data;

    @Enumerated(EnumType.STRING)
    @Column(name = "tp_transacao", nullable = false, length = 20)
    private TipoTransacao tipo;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_usuario", nullable = false)
    private Usuario usuario;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_categoria", nullable = false)
    private Categoria categoria;

    @Column(name = "ds_observacao", length = 255)
    private String observacao;

    protected Transacao() {
    }

    public Transacao(String descricao, BigDecimal valor, LocalDate data, TipoTransacao tipo, Usuario usuario, Categoria categoria, String observacao) {
        setDescricao(descricao);
        setValor(valor);
        setData(data);
        setTipo(tipo);
        setUsuario(usuario);
        setCategoria(categoria);
        setObservacao(observacao);
    }

    @PrePersist
    void preencherData() {
        if (this.data == null) {
            this.data = LocalDate.now();
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

    public LocalDate getData() {
        return data;
    }

    public void setData(LocalDate data) {
        this.data = data;
    }

    public TipoTransacao getTipo() {
        return tipo;
    }

    public void setTipo(TipoTransacao tipo) {
        this.tipo = tipo;
    }

    public Usuario getUsuario() {
        return usuario;
    }

    public void setUsuario(Usuario usuario) {
        this.usuario = usuario;
    }

    public Categoria getCategoria() {
        return categoria;
    }

    public void setCategoria(Categoria categoria) {
        this.categoria = categoria;
    }

    public String getObservacao() {
        return observacao;
    }

    public void setObservacao(String observacao) {
        this.observacao = observacao;
    }
}
