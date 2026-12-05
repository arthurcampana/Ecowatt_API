package com.ecowatt.demo.integration.config;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Mesma verificacao de CORS, porem com as origens vindas de uma configuracao
 * diferente da padrao (app.cors.allowed-origins). Comprova que a lista de
 * origens e dirigida por configuracao: uma origem recem-configurada e aceita e
 * um localhost que nao esta na lista passa a ser recusado.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@TestPropertySource(properties =
        "app.cors.allowed-origins=https://ecowatt.exemplo.com, https://outro.exemplo.com")
class CorsConfigConfiguradoIntegrationTest {

    private static final String ROTA = "/usuario/login";

    @Autowired
    private MockMvc mockMvc;

    @Test
    void aceitaOrigemConfigurada() throws Exception {
        mockMvc.perform(options(ROTA)
                        .header(HttpHeaders.ORIGIN, "https://outro.exemplo.com")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "POST"))
                .andExpect(status().isOk())
                .andExpect(header().string(
                        HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN,
                        "https://outro.exemplo.com"));
    }

    @Test
    void deixaDeAceitarLocalhostQuandoConfigurado() throws Exception {
        mockMvc.perform(options(ROTA)
                        .header(HttpHeaders.ORIGIN, "http://localhost:5500")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "POST"))
                .andExpect(status().isForbidden());
    }
}
