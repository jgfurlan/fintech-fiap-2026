package br.com.fiap.fintech.domain.model;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "TB_TRANSACAO")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Transacao {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "sq_transacao")
    @SequenceGenerator(name = "sq_transacao", sequenceName = "SQ_TB_TRANSACAO", allocationSize = 1)
    @Column(name = "id_transacao")
    private Long id;

    @Column(name = "ds_transacao", nullable = false, length = 150)
    private String descricao;

    @Column(name = "vl_transacao", nullable = false, precision = 12, scale = 2)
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

    @PrePersist
    public void prePersist() {
        if (this.data == null) {
            this.data = LocalDate.now();
        }
    }
}
