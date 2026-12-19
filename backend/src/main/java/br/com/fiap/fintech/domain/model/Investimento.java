package br.com.fiap.fintech.domain.model;

import br.com.fiap.fintech.domain.Dinheiro;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "T_FIN_INVESTIMENTO")
public class Investimento {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "sq_fin_investimento")
    @SequenceGenerator(name = "sq_fin_investimento", sequenceName = "SQ_FIN_INVESTIMENTO", allocationSize = 1)
    @Column(name = "id_investimento")
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(name = "tp_investimento", nullable = false, length = 20)
    private TipoInvestimento tipo;

    @Column(name = "nm_investimento", nullable = false, length = 100)
    private String nome;

    /** Banco ou corretora. */
    @Column(name = "nm_instituicao", nullable = false, length = 100)
    private String instituicao;

    @Column(name = "vl_investimento", nullable = false, precision = 15, scale = 2)
    private BigDecimal valor;

    @Column(name = "dt_investimento", nullable = false)
    private LocalDate data;

    @Column(name = "dt_vencimento")
    private LocalDate vencimento;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_usuario", nullable = false, updatable = false)
    private Usuario usuario;

    protected Investimento() {
    }

    public Investimento(Usuario usuario) {
        this.usuario = usuario;
    }

    public Long getId() {
        return id;
    }

    public TipoInvestimento getTipo() {
        return tipo;
    }

    public void setTipo(TipoInvestimento tipo) {
        this.tipo = tipo;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getInstituicao() {
        return instituicao;
    }

    public void setInstituicao(String instituicao) {
        this.instituicao = instituicao;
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

    public LocalDate getVencimento() {
        return vencimento;
    }

    public void setVencimento(LocalDate vencimento) {
        this.vencimento = vencimento;
    }
}
