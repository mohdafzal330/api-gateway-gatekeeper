package com.gatekeeper.api_management.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Setter
@Getter
@AllArgsConstructor
public class HealthResponse {
    private String appStatus;
    private String dbStatus;
    private LocalDateTime timestamp;
}

