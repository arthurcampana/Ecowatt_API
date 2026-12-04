package com.ecowatt.demo.repository;

import com.ecowatt.demo.model.Consumo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;

import java.util.List;

public interface ConsumoRepository extends JpaRepository<Consumo, Long> {

    List<Consumo> findByUsuarioId(Long usuarioId);

    /** Remove todos os consumos de um usuario (usado na exclusao da conta - LGPD). */
    @Modifying
    long deleteByUsuarioId(Long usuarioId);
}
