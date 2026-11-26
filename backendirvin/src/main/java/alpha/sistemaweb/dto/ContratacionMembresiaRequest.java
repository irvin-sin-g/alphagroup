package alpha.sistemaweb.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ContratacionMembresiaRequest {

    @NotNull(message = "La membresía es obligatoria")
    private Long membresiaId;
}