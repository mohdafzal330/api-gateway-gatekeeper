package com.gatekeeper.api_management.controller;

import com.gatekeeper.api_management.dto.request.OrganizationRequest;
import com.gatekeeper.api_management.dto.request.OrganizationStatusRequest;
import com.gatekeeper.api_management.dto.request.TenantAdminRequest;
import com.gatekeeper.api_management.dto.response.OrganizationResponse;
import com.gatekeeper.api_management.dto.response.TenantAdminResponse;
import com.gatekeeper.api_management.service.OrganizationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/platform/organizations")
public class PlatformOrganizationController {
    private final OrganizationService organizationService;

    public PlatformOrganizationController(OrganizationService organizationService) {
        this.organizationService = organizationService;
    }

    @PostMapping()
    public ResponseEntity<OrganizationResponse> create(@Valid @RequestBody OrganizationRequest request){
        return ResponseEntity.status(HttpStatus.CREATED).body(this.organizationService.create(request));
    }

    @GetMapping()
    public ResponseEntity<List<OrganizationResponse>> findAll(){
        return ResponseEntity.ok(this.organizationService.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrganizationResponse> findById(@PathVariable Long id){
        return ResponseEntity.ok(this.organizationService.findById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<OrganizationResponse> update(@PathVariable Long id, @Valid @RequestBody OrganizationRequest request){
        return ResponseEntity.ok(this.organizationService.update(id, request));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<OrganizationResponse> changeStatus(@PathVariable Long id, @Valid @RequestBody OrganizationStatusRequest request){
        return ResponseEntity.ok(this.organizationService.changeStatus(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id){
        this.organizationService.delete(id);
        return ResponseEntity.noContent().build();
    }

    // Tenant Crud endpoints
    @PostMapping("/{organizationId}/tenant-admin")
    public ResponseEntity<TenantAdminResponse> createTenantAdmin(@PathVariable Long organizationId, @Valid @RequestBody TenantAdminRequest request){
        return ResponseEntity.status(HttpStatus.CREATED).body(
                this.organizationService.createTenantAdmin(organizationId, request));
    }

    @GetMapping("/{organizationId}/tenant-admin")
    public ResponseEntity<TenantAdminResponse> getTenantAdmin(@PathVariable Long organizationId){
        return ResponseEntity.ok(this.organizationService.getTenantAdmin(organizationId));
    }

    @PutMapping("/{organizationId}/tenant-admin")
    public ResponseEntity<TenantAdminResponse> updateTenantAdmin(@PathVariable Long organizationId, @Valid @RequestBody TenantAdminRequest request){
        return ResponseEntity.ok(this.organizationService.updateTenantAdmin(organizationId, request));
    }

    @DeleteMapping("/{organizationId}/tenant-admin")
    public ResponseEntity<Void> deleteTenantAdmin(@PathVariable Long organizationId){
        this.organizationService.deleteTenantAdmin(organizationId);
        return ResponseEntity.noContent().build();
    }
}
