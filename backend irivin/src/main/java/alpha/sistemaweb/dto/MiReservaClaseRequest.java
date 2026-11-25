package alpha.sistemaweb.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class MiReservaClaseRequest {

    @NotNull(
        message = "Selecciona una clase"
    )
    private Long sesionId;
}