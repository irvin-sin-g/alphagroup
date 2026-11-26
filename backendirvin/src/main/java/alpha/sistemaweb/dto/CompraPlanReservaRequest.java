package alpha.sistemaweb.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CompraPlanReservaRequest {

    @NotNull(
        message = "Selecciona un plan"
    )
    private Long planId;
}