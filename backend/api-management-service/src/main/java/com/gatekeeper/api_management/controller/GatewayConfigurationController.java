package com.gatekeeper.api_management.controller;

import com.gatekeeper.api_management.dto.response.RouteResponse;
import com.gatekeeper.api_management.service.RouteService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/gateway")
public class GatewayConfigurationController {
    private final RouteService routeService;

    public GatewayConfigurationController(RouteService routeService) {
        this.routeService = routeService;
    }

    @GetMapping("/routes")
    public ResponseEntity<List<RouteResponse>> getAllActiveRoutes(){
        return ResponseEntity.ok(this.routeService.findAllActiveForGateway());
    }
}
