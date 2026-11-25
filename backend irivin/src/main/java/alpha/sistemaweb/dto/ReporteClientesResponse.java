package alpha.sistemaweb.dto;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReporteClientesResponse {

    private long clientesActivos;

    private long conGym;

    private long conIndoor;

    private long conBarre;

    private long sinServicioActivo;

    private long conMasDeUnServicio;

    private List<Cliente> detalle;

    @Getter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Cliente {

        private Long id;

        private String nombre;

        private String telefono;

        private String correo;

        private boolean gym;

        private boolean indoor;

        private boolean barre;

        private int serviciosActivos;
    }
}