package br.com.fiap.fintech.repository;

import br.com.fiap.fintech.domain.model.Objetivo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ObjetivoRepository extends JpaRepository<Objetivo, Long> {
    List<Objetivo> findByUsuarioIdOrderByDataAlvoAscIdAsc(Long usuarioId);

    Optional<Objetivo> findByIdAndUsuarioId(Long id, Long usuarioId);
}
