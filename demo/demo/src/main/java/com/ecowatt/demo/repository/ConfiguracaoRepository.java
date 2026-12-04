package com.ecowatt.demo.repository;

import com.ecowatt.demo.model.Configuracao;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;

import java.util.Optional;

public interface ConfiguracaoRepository extends JpaRepository<Configuracao, Long> {

    Optional<Configuracao> findByUsuarioId(Long usuarioId);

    /** Remove todas as configuracoes de um usuario (usado na exclusao da conta - LGPD). */
    @Modifying
    long deleteByUsuarioId(Long usuarioId);
}