package alpha.sistemaweb.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ReservaClaseRequest {

    @NotNull(
        message = "Selecciona un cliente"
    )
    private Long clienteId;

    @NotNull(
        message = "Selecciona una clase"
    )
    private Long sesionId;
}