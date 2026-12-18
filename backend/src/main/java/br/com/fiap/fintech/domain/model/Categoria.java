package br.com.fiap.fintech.domain.model;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "TB_CATEGORIA")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Categoria {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "sq_categoria")
    @SequenceGenerator(name = "sq_categoria", sequenceName = "SQ_TB_CATEGORIA", allocationSize = 1)
    @Column(name = "id_categoria")
    private Long id;

    @Column(name = "nm_categoria", nullable = false, length = 60)
    private String nome;

    @Column(name = "ds_categoria", length = 255)
    private String descricao;

    @Column(name = "ds_icone", length = 50)
    private String icone;

    @Column(name = "vl_limite_mensal", precision = 12, scale = 2)
    private BigDecimal limiteMensal;

    @Enumerated(EnumType.STRING)
    @Column(name = "tp_categoria", nullable = false, length = 20)
    private TipoCategoria tipo;
}
