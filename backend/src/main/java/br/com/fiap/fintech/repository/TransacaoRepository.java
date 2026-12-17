package br.com.fiap.fintech.repository;

import br.com.fiap.fintech.domain.model.Transacao;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TransacaoRepository extends JpaRepository<Transacao, Long> {
    List<Transacao> findByUsuarioId(Long usuarioId);
    List<Transacao> findByUsuarioIdOrderByDataDesc(Long usuarioId);
    List<Transacao> findByCategoriaId(Long categoriaId);
}
