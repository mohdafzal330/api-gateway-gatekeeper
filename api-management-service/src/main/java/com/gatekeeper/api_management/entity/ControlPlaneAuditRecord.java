package com.gatekeeper.api_management.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "control_plane_audit_records")
@Setter
@Getter
public class ControlPlaneAuditRecord {
}
