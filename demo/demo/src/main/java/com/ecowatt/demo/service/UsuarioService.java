package com.ecowatt.demo.service;

import com.ecowatt.demo.dto.*;
import com.ecowatt.demo.model.Usuario;
import com.ecowatt.demo.repository.ConfiguracaoRepository;
import com.ecowatt.demo.repository.ConsumoRepository;
import com.ecowatt.demo.repository.EquipamentoUsuarioRepository;
import com.ecowatt.demo.repository.EventoUsoRepository;
import com.ecowatt.demo.repository.PrevisaoConsumoRepository;
import com.ecowatt.demo.repository.UsuarioRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final ConsumoRepository consumoRepository;
    private final ConfiguracaoRepository configuracaoRepository;
    private final EquipamentoUsuarioRepository equipamentoUsuarioRepository;
    private final PrevisaoConsumoRepository previsaoConsumoRepository;
    private final EventoUsoRepository eventoUsoRepository;

    public UsuarioService(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder,
            ConsumoRepository consumoRepository,
            ConfiguracaoRepository configuracaoRepository,
            EquipamentoUsuarioRepository equipamentoUsuarioRepository,
            PrevisaoConsumoRepository previsaoConsumoRepository,
            EventoUsoRepository eventoUsoRepository
    ){
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.consumoRepository = consumoRepository;
        this.configuracaoRepository = configuracaoRepository;
        this.equipamentoUsuarioRepository = equipamentoUsuarioRepository;
        this.previsaoConsumoRepository = previsaoConsumoRepository;
        this.eventoUsoRepository = eventoUsoRepository;
    }

    // Versao vigente dos Termos de Uso / Politica de Privacidade. Fonte unica da
    // verdade: o DTO, o modelo Usuario e o texto exibido no front devem refletir
    // esta mesma versao. Ao mudar os termos, suba esta versao aqui.
    public static final String VERSAO_TERMOS = "1.0";

    // CREATE
    public UsuarioResponseDTO cadastrarUsuario(UsuarioRequestDTO dto){
        Usuario usuario = new Usuario();

        usuario.setNome(dto.nome());
        usuario.setEmail(dto.email());
        usuario.setSenha(passwordEncoder.encode(dto.senha()));
        usuario.setDataRegistro(LocalDate.now());
        usuario.setRole("USER");
        // Consentimento LGPD: o @AssertTrue no DTO ja garante que aceiteTermos e
        // verdadeiro; aqui registramos quando e qual versao foi aceita.
        usuario.setTermosAceitosEm(LocalDateTime.now());
        usuario.setTermosVersao(VERSAO_TERMOS);

        usuario = usuarioRepository.save(usuario);

        return new UsuarioResponseDTO(usuario);
    }

    // READ ALL
    public List<UsuarioResponseDTO> listarUsuarios(){
        return usuarioRepository.findAll()
                .stream()
                .map(UsuarioResponseDTO::new)
                .collect(Collectors.toList());
    }

    // READ ONE
    public Optional<UsuarioResponseDTO> buscarUsuario(Long id){
        return usuarioRepository.findById(id)
                .map(UsuarioResponseDTO::new);
    }

    // UPDATE
    public Optional<UsuarioResponseDTO> alterarUsuario(Long id, UsuarioUpdateDTO dto){
        return usuarioRepository.findById(id).map(usuario -> {

            // Nome em branco e ignorado, para nao apagar o nome do usuario.
            if(dto.nome() != null && !dto.nome().isBlank()){
                usuario.setNome(dto.nome().trim());
            }

            if(dto.senha() != null){
                usuario.setSenha(passwordEncoder.encode(dto.senha()));
            }

            usuarioRepository.save(usuario);

            return new UsuarioResponseDTO(usuario);
        });
    }

    // DELETE
    // LGPD: a exclusao da conta remove o usuario E todos os dados pessoais
    // vinculados a ele (consumos, configuracoes, equipamentos, previsoes e
    // eventos de uso), cumprindo o que os Termos de Uso prometem. Os filhos sao
    // apagados antes do usuario para respeitar as chaves estrangeiras; tudo em
    // uma unica transacao, para nao deixar dados orfaos se algo falhar.
    @Transactional
    public boolean excluirUsuario(Long id){
        if(!usuarioRepository.existsById(id)){
            return false;
        }

        eventoUsoRepository.deleteByUsuarioId(id);
        previsaoConsumoRepository.deleteByUsuarioId(id);
        consumoRepository.deleteByUsuarioId(id);
        configuracaoRepository.deleteByUsuarioId(id);
        equipamentoUsuarioRepository.deleteByUsuarioId(id);

        usuarioRepository.deleteById(id);
        return true;
    }
}