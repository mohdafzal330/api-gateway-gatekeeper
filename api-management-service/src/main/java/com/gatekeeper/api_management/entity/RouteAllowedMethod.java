package com.gatekeeper.api_management.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "route_allowed_methods")
@Setter
@Getter
public class RouteAllowedMethod {
}
