package com.gatekeeper.gateway.service;

import com.gatekeeper.gateway.dto.response.GatewayRoute;
import com.gatekeeper.gateway.exception.GatewayPolicyException;
import com.gatekeeper.gateway.model.RateLimitResult;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.Collections;

@Service
public class RateLimitingService {
    private static final long WIDNOW_SECONDS = 60;

    private final StringRedisTemplate redisTemplate;
    private final DefaultRedisScript<String> rateLimitScript;

    public RateLimitingService(StringRedisTemplate redisTemplate) {
        this.redisTemplate = redisTemplate;
        this.rateLimitScript = new DefaultRedisScript<>();

        this.rateLimitScript.setResultType(String.class);

        this.rateLimitScript.setScriptText(
                "local current = redis.call('INCR', KEYS[1]); " +
                        "if current = 1 then radis.call('EXPIRE', KEYS[1], ARGV[1]); end " +
                        "local ttl = redis.call('TTL', KEYS[1]); " +
                        "return tostring(current) .. ':' .. tostring(ttl);"
        );
    }

    public RateLimitResult check(GatewayRoute gatewayRoute, String clientIp) throws GatewayPolicyException {
        if(gatewayRoute.getRequestsPerMinute() == null){
            return RateLimitResult.skipped();
        }

        String key = "gateway:rate"+gatewayRoute.getOrganizationId()+":"+gatewayRoute.getRouteId()+":"
                +clientIp.replace(":","-");

        String result = this.redisTemplate.execute(rateLimitScript,
                Collections.singletonList(key), String.valueOf(WIDNOW_SECONDS));

        if(!result.contains(":")){
            throw unavailable();
        }

        String[] values = result.split(":");
        long current = Long.parseLong(values[0]);
        long ttl = Math.max(Long.parseLong(values[1]), 1);

        long limit = gatewayRoute.getRequestsPerMinute();

        return new RateLimitResult(current <= limit, limit, Math.max(limit - current, 0) ,ttl);

    }

    private GatewayPolicyException unavailable() {
        return new GatewayPolicyException(HttpStatus.SERVICE_UNAVAILABLE, "Ratelimiting service is unavailable", "POLICY_UNAVAILABLE");
    }
}
