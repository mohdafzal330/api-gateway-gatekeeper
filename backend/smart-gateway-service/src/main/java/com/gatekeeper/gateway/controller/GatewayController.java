package com.gatekeeper.gateway.controller;

import com.gatekeeper.gateway.exception.GatewayPolicyException;
import com.gatekeeper.gateway.service.GatewayService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class GatewayController {
    private final GatewayService gatewayService;

    public GatewayController(GatewayService gatewayService) {
        this.gatewayService = gatewayService;
    }

    @RequestMapping("**")
    public ResponseEntity<byte[]> proxy(HttpServletRequest request) throws GatewayPolicyException {
        return this.gatewayService.handle(request);
    }

}
