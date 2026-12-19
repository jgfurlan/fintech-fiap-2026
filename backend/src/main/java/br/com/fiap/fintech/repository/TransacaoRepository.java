package br.com.fiap.fintech.repository;

import br.com.fiap.fintech.domain.model.Transacao;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TransacaoRepository extends JpaRepository<Transacao, Long> {
    List<Transacao> findByUsuarioIdOrderByDataDesc(Long usuarioId);

    /** O dono faz parte da busca: a transação de outro usuário é igual a uma que não existe. */
    Optional<Transacao> findByIdAndUsuarioId(Long id, Long usuarioId);
}
