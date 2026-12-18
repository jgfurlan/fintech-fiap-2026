package br.com.fiap.fintech.domain.model;

import br.com.fiap.fintech.domain.Dinheiro;
import jakarta.persistence.*;

import java.math.BigDecimal;

@Entity
@Table(name = "T_FIN_CATEGORIA")
public class Categoria {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "sq_categoria")
    @SequenceGenerator(name = "sq_categoria", sequenceName = "SQ_FIN_CATEGORIA", allocationSize = 1)
    @Column(name = "id_categoria")
    private Long id;

    @Column(name = "nm_categoria", nullable = false, length = 60)
    private String nome;

    @Column(name = "ds_categoria", length = 255)
    private String descricao;

    @Column(name = "ds_icone", length = 50)
    private String icone;

    @Column(name = "vl_limite_mensal", precision = 15, scale = 2)
    private BigDecimal limiteMensal;

    @Enumerated(EnumType.STRING)
    @Column(name = "tp_categoria", nullable = false, length = 20)
    private TipoCategoria tipo;

    protected Categoria() {
    }

    public Categoria(String nome, String descricao, String icone, BigDecimal limiteMensal, TipoCategoria tipo) {
        setNome(nome);
        setDescricao(descricao);
        setIcone(icone);
        setLimiteMensal(limiteMensal);
        setTipo(tipo);
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getDescricao() {
        return descricao;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }

    public String getIcone() {
        return icone;
    }

    public void setIcone(String icone) {
        this.icone = icone;
    }

    public BigDecimal getLimiteMensal() {
        return Dinheiro.normalizar(limiteMensal);
    }

    public void setLimiteMensal(BigDecimal limiteMensal) {
        this.limiteMensal = Dinheiro.normalizar(limiteMensal);
    }

    public TipoCategoria getTipo() {
        return tipo;
    }

    public void setTipo(TipoCategoria tipo) {
        this.tipo = tipo;
    }
}
