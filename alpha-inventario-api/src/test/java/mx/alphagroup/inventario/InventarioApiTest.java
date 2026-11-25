package mx.alphagroup.inventario;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

/**
 * Pruebas de las reglas críticas. Usan la base MySQL "alphagroup_test" (nunca tocan alphagroup):
 * producto 1 = agua 600 ml (48 pzas), producto 4 = bebida limón (0 pzas, agotada).
 */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:mysql://localhost:3306/alphagroup_test?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=America/Mexico_City",
        "spring.jpa.hibernate.ddl-auto=create-drop"
})
@AutoConfigureMockMvc
class InventarioApiTest {

    private static final String PRODUCTO_NUEVO = """
            {"nombre":"%s","categoriaId":null,"cantidad":10,"costoUnitario":5.50,"precioVenta":10.00,"stockMinimo":3}
            """;

    @Autowired
    private MockMvc mvc;

    @Test
    void sinCredencialesLaApiRechazaLaPeticion() throws Exception {
        mvc.perform(get("/api/productos")).andExpect(status().isUnauthorized());
    }

    @Test
    void gerenteCreaProductoYNoPermiteNombresDuplicados() throws Exception {
        String cuerpo = PRODUCTO_NUEVO.formatted("Agua de prueba 2 L");
        mvc.perform(post("/api/productos").with(httpBasic("gerente", "Gerente123*"))
                        .contentType(MediaType.APPLICATION_JSON).content(cuerpo))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.cantidad").value(10));
        mvc.perform(post("/api/productos").with(httpBasic("gerente", "Gerente123*"))
                        .contentType(MediaType.APPLICATION_JSON).content(cuerpo))
                .andExpect(status().isConflict());
    }

    @Test
    void recepcionistaNoPuedeModificarInventario() throws Exception {
        // Consulta sí; dar de alta, no (solo el gerente administra el inventario).
        mvc.perform(get("/api/productos").with(httpBasic("recepcion", "Recepcion123*")))
                .andExpect(status().isOk());
        mvc.perform(post("/api/productos").with(httpBasic("recepcion", "Recepcion123*"))
                        .contentType(MediaType.APPLICATION_JSON).content(PRODUCTO_NUEVO.formatted("Prueba RNF-04")))
                .andExpect(status().isForbidden());
        // Las salidas (retiros/mermas) también quedan reservadas al gerente.
        mvc.perform(post("/api/movimientos").with(httpBasic("recepcion", "Recepcion123*"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"productoId\":1,\"tipo\":\"MERMA\",\"cantidad\":1,\"motivo\":\"Prueba\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void salidaManualDescuentaElInventario() throws Exception {
        mvc.perform(post("/api/movimientos").with(httpBasic("gerente", "Gerente123*"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"productoId\":1,\"tipo\":\"MERMA\",\"cantidad\":2,\"motivo\":\"Daño\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.stockResultante").value(46));
        mvc.perform(get("/api/productos/1").with(httpBasic("gerente", "Gerente123*")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cantidad").value(46));
        mvc.perform(get("/api/reportes/semanal").with(httpBasic("gerente", "Gerente123*")))
                .andExpect(status().isOk());
    }

    /* ------------------------------- Citas -------------------------------- */

    /** Registra un cliente nuevo (rol USUARIO) y devuelve su username. */
    private String registraCliente(String username) throws Exception {
        mvc.perform(post("/api/auth/registro")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"username":"%s","password":"Cliente123*","nombreCompleto":"Cliente de prueba"}
                                """.formatted(username)))
                .andExpect(status().isCreated());
        return username;
    }

    private static String citaFisioterapia(LocalDate fecha, String hora) {
        return """
                {"servicio":"FISIOTERAPIA","fecha":"%s","hora":"%s","nombreCompleto":"Paciente Prueba",
                 "telefono":"5551234567","observaciones":"Primera consulta","zonaAfectada":"Rodilla derecha",
                 "motivoConsulta":"Dolor al caminar","nivelDolor":7,"cirugiasLesiones":"Ninguna"}
                """.formatted(fecha, hora);
    }

    private static String citaMaderoterapia(LocalDate fecha, String hora) {
        return """
                {"servicio":"MADEROTERAPIA","fecha":"%s","hora":"%s","nombreCompleto":"Paciente Prueba",
                 "telefono":"5559876543","zonaTrabajar":"Abdomen","objetivo":"REDUCTIVO",
                 "condicionesMedicas":"Ninguna"}
                """.formatted(fecha, hora);
    }

    @Test
    void clienteSoloAccedeAlModuloDeCitas() throws Exception {
        String cliente = registraCliente("cliente" + System.nanoTime());

        // Inventario, categorías, guardería y reportes quedan fuera del alcance del cliente.
        mvc.perform(get("/api/productos").with(httpBasic(cliente, "Cliente123*")))
                .andExpect(status().isForbidden());
        mvc.perform(get("/api/categorias").with(httpBasic(cliente, "Cliente123*")))
                .andExpect(status().isForbidden());
        mvc.perform(get("/api/guarderia").with(httpBasic(cliente, "Cliente123*")))
                .andExpect(status().isForbidden());
        mvc.perform(get("/api/reportes/semanal").with(httpBasic(cliente, "Cliente123*")))
                .andExpect(status().isForbidden());

        // Sí puede agendar y consultar únicamente su historial.
        mvc.perform(post("/api/citas").with(httpBasic(cliente, "Cliente123*"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(citaFisioterapia(LocalDate.now().plusDays(3), "08:15")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.usuarioUsername").value(cliente))
                .andExpect(jsonPath("$.estado").value("PENDIENTE"));
        mvc.perform(get("/api/citas/mias").with(httpBasic(cliente, "Cliente123*")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
        mvc.perform(get("/api/citas").with(httpBasic(cliente, "Cliente123*")))
                .andExpect(status().isForbidden());
    }

    @Test
    void noPermiteDosCitasDelMismoServicioEnElMismoHorario() throws Exception {
        String cliente = registraCliente("choque" + System.nanoTime());
        LocalDate fecha = LocalDate.now().plusDays(4);

        mvc.perform(post("/api/citas").with(httpBasic(cliente, "Cliente123*"))
                        .contentType(MediaType.APPLICATION_JSON).content(citaMaderoterapia(fecha, "11:45")))
                .andExpect(status().isCreated());
        mvc.perform(post("/api/citas").with(httpBasic(cliente, "Cliente123*"))
                        .contentType(MediaType.APPLICATION_JSON).content(citaMaderoterapia(fecha, "11:45")))
                .andExpect(status().isConflict());
        // A la misma hora, otro servicio sí está disponible.
        mvc.perform(post("/api/citas").with(httpBasic(cliente, "Cliente123*"))
                        .contentType(MediaType.APPLICATION_JSON).content(citaFisioterapia(fecha, "11:45")))
                .andExpect(status().isCreated());
    }

    @Test
    void personalGestionaCitasYElClienteSoloPuedeCancelarLasSuyas() throws Exception {
        // Recepción agenda a nombre de un cliente sin cuenta y el personal cambia el estado.
        MvcResult creada = mvc.perform(post("/api/citas").with(httpBasic("recepcion", "Recepcion123*"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(citaMaderoterapia(LocalDate.now().plusDays(5), "15:30")))
                .andExpect(status().isCreated())
                .andReturn();
        Integer id = JsonPath.read(creada.getResponse().getContentAsString(), "$.id");

        mvc.perform(patch("/api/citas/" + id + "/estado").with(httpBasic("recepcion", "Recepcion123*"))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"estado\":\"CONFIRMADA\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("CONFIRMADA"));
        mvc.perform(patch("/api/citas/" + id + "/estado").with(httpBasic("gerente", "Gerente123*"))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"estado\":\"ATENDIDA\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("ATENDIDA"));
        // Una cita atendida ya no se puede cancelar.
        mvc.perform(patch("/api/citas/" + id + "/estado").with(httpBasic("gerente", "Gerente123*"))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"estado\":\"CANCELADA\"}"))
                .andExpect(status().isConflict());

        mvc.perform(get("/api/citas").with(httpBasic("recepcion", "Recepcion123*")))
                .andExpect(status().isOk());

        // El cliente puede cancelar su cita pendiente, pero no confirmarla.
        String cliente = registraCliente("propio" + System.nanoTime());
        MvcResult propia = mvc.perform(post("/api/citas").with(httpBasic(cliente, "Cliente123*"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(citaFisioterapia(LocalDate.now().plusDays(6), "09:00")))
                .andExpect(status().isCreated())
                .andReturn();
        Integer idPropia = JsonPath.read(propia.getResponse().getContentAsString(), "$.id");

        mvc.perform(patch("/api/citas/" + idPropia + "/estado").with(httpBasic(cliente, "Cliente123*"))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"estado\":\"CONFIRMADA\"}"))
                .andExpect(status().isForbidden());
        mvc.perform(patch("/api/citas/" + idPropia + "/estado").with(httpBasic(cliente, "Cliente123*"))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"estado\":\"CANCELADA\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("CANCELADA"));
    }
}
