package com.gatekeeper.api_management.service;

import com.gatekeeper.api_management.entity.Organization;
import com.gatekeeper.api_management.entity.OrganizationStatus;
import com.gatekeeper.api_management.exception.ApiException;
import com.gatekeeper.api_management.repository.OrganizationRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;

@Component
public class TenantContext {
    private final OrganizationRepository organizationRepository;

    public TenantContext(OrganizationRepository organizationRepository) {
        this.organizationRepository = organizationRepository;
    }

    public Organization getOrganization(){
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if(!(authentication instanceof JwtAuthenticationToken)){
            throw new ApiException(HttpStatus.FORBIDDEN, "Tenant identity is missing");
        }

        Long organizationId = ((JwtAuthenticationToken) authentication).getToken().getClaim("organizationId");

        if(organizationId == null){
            throw new ApiException(HttpStatus.FORBIDDEN, "Tenant identity is missing");
        }
        return this.organizationRepository.findByIdAndStatus(organizationId,
                OrganizationStatus.ACTIVE.toString()).orElseThrow(
                    () -> new ApiException(HttpStatus.FORBIDDEN, "Organization doesn't exists")
        );
    }
}
