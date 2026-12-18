package com.gatekeeper.api_management.controller;

import com.gatekeeper.api_management.dto.HealthResponse;
import com.gatekeeper.api_management.service.HealthService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/health")
public class HealthController {
    private final HealthService healthService;
    public HealthController(HealthService healthService){
        this.healthService = healthService;
    }

    @GetMapping()
    public ResponseEntity<HealthResponse> health(){
        return ResponseEntity.ok(new HealthResponse(
                "UP",
                this.healthService.getHealth(),
                LocalDateTime.now()
        ));
    }
}
