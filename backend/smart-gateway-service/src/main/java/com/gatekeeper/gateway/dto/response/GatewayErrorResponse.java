package com.gatekeeper.gateway.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class GatewayErrorResponse {
    private int status;
    private String message;
    private String correlationId;
    private LocalDateTime timestamp;
}
