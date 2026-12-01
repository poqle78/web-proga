package funn.j2k.web.security;

import funn.j2k.web.auth.JwtService;
import jakarta.annotation.Priority;
import jakarta.inject.Inject;
import jakarta.ws.rs.Priorities;
import jakarta.ws.rs.container.ContainerRequestContext;
import jakarta.ws.rs.container.ContainerRequestFilter;
import jakarta.ws.rs.ext.Provider;

@Provider
@Priority(Priorities.AUTHENTICATION)
public class JwtAuthenticationFilter implements ContainerRequestFilter {
    static final String INVALID_TOKEN = "jwt.invalid";

    @Inject
    JwtService jwt;

    @Override
    public void filter(ContainerRequestContext ctx) {
        if (ctx.getCookies() == null) {
            return;
        }

        var cookie = ctx.getCookies().get("access_token");
        if (cookie == null) {
            ctx.setProperty(INVALID_TOKEN, true);
            return;
        }

        try {
            JwtPayload payload = jwt.parseAccess(cookie.getValue());

            ctx.setSecurityContext(new JwtSecurityContext(payload, ctx.getSecurityContext().isSecure()));
        } catch (Exception e) {
            ctx.setProperty(INVALID_TOKEN, true);
        }
    }
}