package alpha.sistemaweb.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import alpha.sistemaweb.dto.ClienteBusquedaResponse;
import alpha.sistemaweb.service.ClienteBusquedaService;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/clientes/buscar")
@RequiredArgsConstructor
public class ClienteBusquedaController {

    private final ClienteBusquedaService service;

    @GetMapping
    public ResponseEntity<List<ClienteBusquedaResponse>>
            buscar(
                    @RequestParam(
                        defaultValue = ""
                    )
                    String q) {

        return ResponseEntity.ok(
                service.buscar(q));
    }
}