package com.gatekeeper.api_management.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

//@Entity
//@Table(name = "route_allowed_methods")
@Setter
@Getter
public class RouteAllowedMethod {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "route_pk")
    private ApiRoute apiRoute;

    private String httpMethod;
}
