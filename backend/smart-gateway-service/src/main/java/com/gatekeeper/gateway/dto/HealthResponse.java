package com.gatekeeper.gateway.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Setter
@Getter
@AllArgsConstructor
public class HealthResponse {
    private String appName;
    private String appDescription;
    private String appStatus;
}
