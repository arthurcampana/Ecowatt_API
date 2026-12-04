package com.ecowatt.demo.repository;

import com.ecowatt.demo.model.PrevisaoConsumo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;

import java.util.List;

public interface PrevisaoConsumoRepository extends JpaRepository<PrevisaoConsumo, Long> {

    List<PrevisaoConsumo> findByUsuarioIdOrderByAnoMes(Long usuarioId);

    /** Remove todas as previsoes de um usuario (usado na exclusao da conta - LGPD). */
    @Modifying
    long deleteByUsuarioId(Long usuarioId);
}
