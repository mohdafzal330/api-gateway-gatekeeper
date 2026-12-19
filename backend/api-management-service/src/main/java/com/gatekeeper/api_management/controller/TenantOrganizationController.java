package com.gatekeeper.api_management.controller;

import com.gatekeeper.api_management.dto.request.TenantOrganizationRequest;
import com.gatekeeper.api_management.dto.response.OrganizationResponse;
import com.gatekeeper.api_management.service.OrganizationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/tenant/organization")
public class TenantOrganizationController {
    private final OrganizationService organizationService;

    public TenantOrganizationController(OrganizationService organizationService) {
        this.organizationService = organizationService;
    }

    @GetMapping()
    public ResponseEntity<OrganizationResponse> getOwnOrganization(){
        return ResponseEntity.ok(this.organizationService.getOwnOrganization());
    }

    @PutMapping()
    public ResponseEntity<OrganizationResponse> updateOwnOrganization(@Valid @RequestBody TenantOrganizationRequest request){
        return ResponseEntity.ok(this.organizationService.updateOwnOrganization(request));
    }
}
