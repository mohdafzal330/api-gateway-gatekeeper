package com.gatekeeper.api_management.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

//@Entity
//@Table(name = "api_routes")
@Setter
@Getter
public class ApiRoute {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "organizationId")
    private Organization organization;

    private String routeId;

    private String name;
    private String pathPattern;
    private String targetBaseUrl;
    private String targetPathPrefix;

    private Integer requestsPerMinute;
    private Integer responseTimeoutMs;

    private Boolean idempotencyEnabled;
    private Boolean active;

    private Long configurationVersion;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
