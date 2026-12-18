package com.gatekeeper.gateway.controller;

import com.gatekeeper.gateway.dto.HealthResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/health")
public class HealthController {

    private String appName;
    private String appDesription;
    public HealthController(@Value("${info.app.name}") String appName,
                            @Value("${info.app.name}") String appDesription){
        this.appName = appName;
        this.appDesription = appDesription;
    }

    @GetMapping()
    public ResponseEntity<HealthResponse> health(){
        return ResponseEntity.ok(new HealthResponse(appName, appDesription, "UP"));
    }
}
