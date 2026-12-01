package funn.j2k.web.security;

import java.util.Set;


public record JwtPayload(String username,  Set<String> role, String type) {
}
