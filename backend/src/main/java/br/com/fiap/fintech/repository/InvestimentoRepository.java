package br.com.fiap.fintech.repository;

import br.com.fiap.fintech.domain.model.Investimento;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface InvestimentoRepository extends JpaRepository<Investimento, Long> {
    List<Investimento> findByUsuarioIdOrderByDataDescIdDesc(Long usuarioId);

    Optional<Investimento> findByIdAndUsuarioId(Long id, Long usuarioId);

    @Query("select coalesce(sum(i.valor), 0) from Investimento i where i.usuario.id = :usuarioId")
    BigDecimal somarDoUsuario(Long usuarioId);
}
