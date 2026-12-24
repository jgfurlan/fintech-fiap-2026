package br.com.fiap.fintech.domain.model;

import br.com.fiap.fintech.domain.Dinheiro;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "T_FIN_OBJETIVO")
public class Objetivo {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "sq_fin_objetivo")
    @SequenceGenerator(name = "sq_fin_objetivo", sequenceName = "SQ_FIN_OBJETIVO", allocationSize = 1)
    @Column(name = "id_objetivo")
    private Long id;

    @Column(name = "nm_objetivo", nullable = false, length = 100)
    private String nome;

    @Column(name = "ds_objetivo", length = 255)
    private String descricao;

    @Column(name = "vl_necessario", nullable = false, precision = 15, scale = 2)
    private BigDecimal valorNecessario;

    @Column(name = "dt_alvo", nullable = false)
    private LocalDate dataAlvo;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_usuario", nullable = false, updatable = false)
    private Usuario usuario;

    protected Objetivo() {
    }

    public Objetivo(Usuario usuario) {
        this.usuario = usuario;
    }

    public Long getId() {
        return id;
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

    public BigDecimal getValorNecessario() {
        return Dinheiro.normalizar(valorNecessario);
    }

    public void setValorNecessario(BigDecimal valorNecessario) {
        this.valorNecessario = Dinheiro.normalizar(valorNecessario);
    }

    public LocalDate getDataAlvo() {
        return dataAlvo;
    }

    public void setDataAlvo(LocalDate dataAlvo) {
        this.dataAlvo = dataAlvo;
    }
}
