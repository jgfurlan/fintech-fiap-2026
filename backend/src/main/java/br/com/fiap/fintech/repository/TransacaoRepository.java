package br.com.fiap.fintech.repository;

import br.com.fiap.fintech.domain.model.TipoTransacao;
import br.com.fiap.fintech.domain.model.Transacao;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface TransacaoRepository extends JpaRepository<Transacao, Long> {
    /** Da mais recente para a mais antiga; o id desempata lançamentos do mesmo instante. */
    List<Transacao> findByUsuarioIdAndTipoOrderByDataDescIdDesc(Long usuarioId, TipoTransacao tipo);

    /** Lançamentos do usuário em [inicio, fim). */
    List<Transacao> findByUsuarioIdAndDataGreaterThanEqualAndDataLessThan(Long usuarioId, LocalDateTime inicio,
            LocalDateTime fim);

    Optional<Transacao> findFirstByUsuarioIdAndTipoOrderByDataDescIdDesc(Long usuarioId, TipoTransacao tipo);

    /** Dono e tipo fazem parte da busca: o de outro usuário, ou de outro tipo, é igual a um que não existe. */
    Optional<Transacao> findByIdAndUsuarioIdAndTipo(Long id, Long usuarioId, TipoTransacao tipo);
}
