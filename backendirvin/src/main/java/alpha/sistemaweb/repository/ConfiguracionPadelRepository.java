package alpha.sistemaweb.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import alpha.sistemaweb.model.ConfiguracionPadel;

@Repository
public interface ConfiguracionPadelRepository
        extends JpaRepository<ConfiguracionPadel, Long> {

}