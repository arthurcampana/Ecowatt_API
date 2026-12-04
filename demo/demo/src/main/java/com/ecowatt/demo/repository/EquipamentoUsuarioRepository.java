package com.ecowatt.demo.repository;

import com.ecowatt.demo.model.EquipamentoUsuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;

import java.util.List;
import java.util.Optional;

public interface EquipamentoUsuarioRepository extends JpaRepository<EquipamentoUsuario, Long> {

    Optional<EquipamentoUsuario> findByusuario_id(Long EquipamentousuarioId);
    List<EquipamentoUsuario> findAllByUsuarioId(Long UsuarioId);
    Optional<EquipamentoUsuario> findByUsuarioIdAndEquipamentoId(
            Long usuarioId,
            Long equipamentoId
    );

    /** Remove todos os equipamentos vinculados a um usuario (exclusao da conta - LGPD). */
    @Modifying
    long deleteByUsuarioId(Long usuarioId);
}