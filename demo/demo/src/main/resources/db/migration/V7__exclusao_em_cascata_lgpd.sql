-- Exclusao da conta em cascata (LGPD). Os Termos de Uso prometem que excluir a
-- conta remove os dados pessoais do usuario. As chaves estrangeiras originais
-- (V1, V2, V5) nao tinham ON DELETE CASCADE, entao apagar um usuario com dados
-- vinculados violava a integridade referencial e a exclusao falhava.
--
-- Esta migration recria essas FKs com ON DELETE CASCADE, garantindo no nivel do
-- banco que ao remover o usuario seus consumos, configuracoes, equipamentos,
-- previsoes e eventos de uso sejam removidos junto. A aplicacao tambem faz a
-- exclusao ordenada (UsuarioService), mas o cascade no banco cobre qualquer
-- remocao direta (ex.: scripts, Spark) e evita dados orfaos.

-- consumo
ALTER TABLE consumo DROP CONSTRAINT fk_consumo_usuario;
ALTER TABLE consumo
    ADD CONSTRAINT fk_consumo_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuario(usuario_id)
    ON DELETE CASCADE;

-- configuracao
ALTER TABLE configuracao DROP CONSTRAINT fk_configuracao_usuario;
ALTER TABLE configuracao
    ADD CONSTRAINT fk_configuracao_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuario(usuario_id)
    ON DELETE CASCADE;

-- equipamento_usuario
ALTER TABLE equipamento_usuario DROP CONSTRAINT fk_equipamento_usuario_usuario;
ALTER TABLE equipamento_usuario
    ADD CONSTRAINT fk_equipamento_usuario_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuario(usuario_id)
    ON DELETE CASCADE;

-- evento_uso
ALTER TABLE evento_uso DROP CONSTRAINT fk_evento_uso_usuario;
ALTER TABLE evento_uso
    ADD CONSTRAINT fk_evento_uso_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuario(usuario_id)
    ON DELETE CASCADE;

-- previsao_consumo
ALTER TABLE previsao_consumo DROP CONSTRAINT fk_previsao_consumo_usuario;
ALTER TABLE previsao_consumo
    ADD CONSTRAINT fk_previsao_consumo_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuario(usuario_id)
    ON DELETE CASCADE;
