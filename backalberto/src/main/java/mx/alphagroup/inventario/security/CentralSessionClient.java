package mx.alphagroup.inventario.security;

import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class CentralSessionClient {
    private final RestClient client = RestClient.create();
    private final String apiUrl;

    public CentralSessionClient(@Value("${alpha.auth.api-url:http://localhost:8080/api}") String apiUrl) {
        this.apiUrl = apiUrl.replaceAll("/$", "");
    }

    public CentralSessionUser currentUser(String cookie) {
        return client.get().uri(apiUrl + "/auth/me").header(HttpHeaders.COOKIE, cookie)
                .retrieve().body(CentralSessionUser.class);
    }

    public List<CentralSessionUser> clients(String cookie) {
        List<CentralSessionUser> users = client.get().uri(apiUrl + "/auth/usuarios")
                .header(HttpHeaders.COOKIE, cookie).retrieve().body(
                        new org.springframework.core.ParameterizedTypeReference<List<CentralSessionUser>>() { });
        return users == null ? List.of() : users;
    }
}
