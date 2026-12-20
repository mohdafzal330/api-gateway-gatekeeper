package com.gatekeeper.gateway.service;

import com.gatekeeper.gateway.dto.response.CompiledRoute;
import com.gatekeeper.gateway.dto.response.GatewayErrorResponse;
import com.gatekeeper.gateway.dto.response.GatewayRoute;
import com.gatekeeper.gateway.exception.GatewayPolicyException;
import com.gatekeeper.gateway.model.RateLimitResult;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.cglib.core.Local;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import tools.jackson.databind.ObjectMapper;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

@Service
public class GatewayService {
    private final RouteRegistry routeRegistry;
    private final ObjectMapper objectMapper;
    private final RateLimitingService rateLimitingService;
    private final IdempotencyService idempotencyService;

    public GatewayService(RouteRegistry routeRegistry, ObjectMapper objectMapper, RateLimitingService rateLimitingService, IdempotencyService idempotencyService) {
        this.routeRegistry = routeRegistry;
        this.objectMapper = objectMapper;
        this.rateLimitingService = rateLimitingService;
        this.idempotencyService = idempotencyService;
    }

    public ResponseEntity<byte[]> handle(HttpServletRequest request) throws GatewayPolicyException {
        long startedAt = System.nanoTime();
        String correlationId = generateCorrelationId(request);
        String outcome = "TARGET_ERROR";
        int statusCode = HttpStatus.INTERNAL_SERVER_ERROR.value();
        boolean rateLimited = false;
        HttpHeaders policyHeaders = new HttpHeaders();

        // 1. Compiled routes for incoming requests
        Optional<CompiledRoute> matchedRoute = this.routeRegistry.find(request.getRequestURI());

        if(matchedRoute.isEmpty()){
            outcome = "ROUTE_NOT_FOUND";
            statusCode = HttpStatus.NOT_FOUND.value();
            return error(HttpStatus.NOT_FOUND, "No active route matches", correlationId, null);
        }
        CompiledRoute compiledRoute = matchedRoute.get();
        GatewayRoute gatewayRoute = compiledRoute.getGatewayRoute();

        if(!gatewayRoute.getAllowedMethods().contains(request.getMethod())){
            outcome = "ROUTE_NOT_FOUND";
            statusCode = HttpStatus.METHOD_NOT_ALLOWED.value();
            HttpHeaders headers = new HttpHeaders();
            headers.set(HttpHeaders.ALLOW, String.join(", ", gatewayRoute.getAllowedMethods()));
            return error(HttpStatus.METHOD_NOT_ALLOWED, "HTTP method is not allowed for this route", correlationId, headers);
        }

        // 2. Rate limiting
        RateLimitResult rateLimitResult = this.rateLimitingService.check(gatewayRoute, request.getRemoteAddr());
        policyHeaders = rateLimitHeaders(rateLimitResult);

        if(!rateLimitResult.isAllowed()){
            rateLimited = true;
            outcome = "RATE_LIMITED";
            statusCode = HttpStatus.TOO_MANY_REQUESTS.value();

            policyHeaders.set(HttpHeaders.RETRY_AFTER, String.valueOf(rateLimitResult.getRetryAfterSeconds()));

            return error(HttpStatus.TOO_MANY_REQUESTS, "Rate limit exceeded", correlationId, policyHeaders);
        }

        // 3. Idempotency
        if(gatewayRoute.isIdempotencyEnabled() && "POST".equals(request.getMethod())){

        }
        // 4. Apply route header rules
        // 5. Redirect to target
        // 6. Apply route header rules on response
        // 7. Store response if idempotent route
        // 8. Return response to client
        return null;
    }

    private HttpHeaders rateLimitHeaders(RateLimitResult rateLimitResult) {
        HttpHeaders headers = new HttpHeaders();
        if(rateLimitResult.getLimit() > 0) {
            headers.set("X-RateLimit-Limit", String.valueOf(rateLimitResult.getLimit()));
            headers.set("X-RateLimit-Remaining", String.valueOf(rateLimitResult.getRemaining()));
        }
        return headers;
    }

    private ResponseEntity<byte[]> error(HttpStatus httpStatus, String message, String correlationId, HttpHeaders additionalHttpHeaders) {
        GatewayErrorResponse errorResponse = new GatewayErrorResponse(httpStatus.value(),
                message, correlationId, LocalDateTime.now());

        HttpHeaders headers = additionalHttpHeaders == null ? new HttpHeaders() : additionalHttpHeaders;

        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("X-Correlation_ID", correlationId);

        return ResponseEntity.status(httpStatus).headers(headers)
                .body(objectMapper.writeValueAsString(errorResponse).getBytes(StandardCharsets.UTF_8));
    }

    private String generateCorrelationId(HttpServletRequest request) {
        String correlationId = request.getHeader("X-Correlation-ID");
        if(correlationId == null || correlationId.trim().isEmpty()){
            return UUID.randomUUID().toString();
        }
        return correlationId;
    }
}
