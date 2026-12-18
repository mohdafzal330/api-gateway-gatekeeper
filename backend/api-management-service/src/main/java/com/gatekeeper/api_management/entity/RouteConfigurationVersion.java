package com.gatekeeper.api_management.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

//@Entity
//@Table(name = "route_configuration_versions")
@Setter
@Getter
public class RouteConfigurationVersion {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "organization_id")
    private Organization organization;

    private String routeId;
    private Long versionNumber;
    private String changeType;
    private String configurationSnapshot;

    private LocalDateTime createdAt;
}
