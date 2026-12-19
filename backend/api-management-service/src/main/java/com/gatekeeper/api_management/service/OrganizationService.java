package com.gatekeeper.api_management.service;

import com.gatekeeper.api_management.dto.request.OrganizationRequest;
import com.gatekeeper.api_management.dto.request.OrganizationStatusRequest;
import com.gatekeeper.api_management.dto.request.TenantAdminRequest;
import com.gatekeeper.api_management.dto.request.TenantOrganizationRequest;
import com.gatekeeper.api_management.dto.response.OrganizationResponse;
import com.gatekeeper.api_management.dto.response.TenantAdminResponse;
import com.gatekeeper.api_management.entity.ManagementUser;
import com.gatekeeper.api_management.entity.Organization;
import com.gatekeeper.api_management.entity.OrganizationStatus;
import com.gatekeeper.api_management.entity.Role;
import com.gatekeeper.api_management.events.GatewayConfigurationEventService;
import com.gatekeeper.api_management.exception.ApiException;
import com.gatekeeper.api_management.repository.ManagementUserRepository;
import com.gatekeeper.api_management.repository.OrganizationRepository;
import com.gatekeeper.api_management.repository.RoleRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class OrganizationService {
    private final OrganizationRepository organizationRepository;
    private final ManagementUserRepository managementUserRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final TenantContext tenantContext;
    private final AuditService auditService;
    private final GatewayConfigurationEventService gatewayConfigurationEventService;

    public OrganizationService(OrganizationRepository organizationRepository,
                               ManagementUserRepository managementUserRepository, RoleRepository roleRepository, PasswordEncoder passwordEncoder, TenantContext tenantContext, AuditService auditService, GatewayConfigurationEventService gatewayConfigurationEventService) {
        this.organizationRepository = organizationRepository;
        this.managementUserRepository = managementUserRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.tenantContext = tenantContext;
        this.auditService = auditService;
        this.gatewayConfigurationEventService = gatewayConfigurationEventService;
    }

    @Transactional
    public OrganizationResponse create(OrganizationRequest request) {
        long startedAt = System.nanoTime();

        validateUniqueOrganization(request.getName(), request.getSlug(), null);

        Organization organization = new Organization();
        organization.setName(request.getName());
        organization.setSlug(request.getSlug());
        organization.setStatus(OrganizationStatus.PENDING.toString());
        organization.setCreatedAt(LocalDateTime.now());
        organization.setUpdatedAt(LocalDateTime.now());

        this.auditService.record(organization, "CREATE_ORGANIZATION", "ORGANIZATION", organization.getId().toString(),
                startedAt, "Organization Created in PENDING status");

        this.organizationRepository.save(organization);

        return OrganizationResponse.from(organization);
    }

    @Transactional(readOnly = true)
    public List<OrganizationResponse> findAll() {
        List<Organization> organizations = this.organizationRepository.findAllByStatusNot(
                OrganizationStatus.DELETED.toString()
        );
        return organizations.stream().map(OrganizationResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public OrganizationResponse findById(Long id) {
        Organization organization = getOrganizationOrThrow(id);
        return OrganizationResponse.from(organization);
    }

    @Transactional()
    public OrganizationResponse update(Long id, @Valid OrganizationRequest request) {
        long startedAt = System.nanoTime();
        Organization organization = getOrganizationOrThrow(id);

        validateUniqueOrganization(request.getName(), request.getSlug(), organization.getId());

        organization.setName(request.getName());
        organization.setSlug(request.getSlug());
        organization.setUpdatedAt(LocalDateTime.now());

        this.auditService.record(organization, "UPDATE_ORGANIZATION", "ORGANIZATION", organization.getId().toString(),
                startedAt, "Organization UPDATED");

        this.gatewayConfigurationEventService.publish("ORGANIZATION_UPDATED", organization.getId(),
                null, null);

        return OrganizationResponse.from(organization);
    }

    @Transactional()
    public OrganizationResponse changeStatus(Long id, @Valid OrganizationStatusRequest request) {
        long startedAt = System.nanoTime();
        Organization organization = getOrganizationOrThrow(id);

        if(request.getStatus().equals(OrganizationStatus.DELETED.toString())){
            throw new ApiException(HttpStatus.BAD_REQUEST, "Use DELETE to soft-delete an organization");
        }

        organization.setStatus(request.getStatus());
        organization.setUpdatedAt(LocalDateTime.now());

        this.auditService.record(organization, "CHANGE_ORGANIZATION_STATUS", "ORGANIZATION", organization.getId().toString(),
                startedAt, "Organization Status changed");

        this.gatewayConfigurationEventService.publish("ORGANIZATION_"+request.getStatus(), organization.getId(),
                null, null);

        return OrganizationResponse.from(organization);
    }

    @Transactional()
    public void delete(Long id) {
        long startedAt = System.nanoTime();
        Organization organization = getOrganizationOrThrow(id);

        organization.setStatus(OrganizationStatus.DELETED.toString());
        organization.setDeletedAt(LocalDateTime.now());
        organization.setUpdatedAt(LocalDateTime.now());

        this.auditService.record(organization, "DELETE_ORGANIZATION", "ORGANIZATION", organization.getId().toString(),
                startedAt, "Organization Deleted");

        this.gatewayConfigurationEventService.publish("ORGANIZATION_DELETED", organization.getId(),
                null, null);
    }

    // Tenant Admin

    @Transactional
    public TenantAdminResponse createTenantAdmin(Long organizationId, TenantAdminRequest request) {
        long startedAt = System.nanoTime();
        Organization organization = getOrganizationOrThrow(organizationId);

        if(this.managementUserRepository.findByOrganizationId(organizationId).isPresent()) {
            throw new ApiException(HttpStatus.CONFLICT,
                    "This organization already has a tenant administrator");
        }

        if(managementUserRepository.existsByUsername(request.getUsername())) {
            throw new ApiException(HttpStatus.CONFLICT, "Username already exists");
        }

        Role role = roleRepository.findByName("TENANT_ADMIN")
                .orElseThrow(() -> new ApiException(HttpStatus.INTERNAL_SERVER_ERROR,
                        "TENANT_ADMIN role is missing"));

        ManagementUser user = new ManagementUser();
        user.setOrganization(organization);
        user.setRole(role);
        user.setUsername(request.getUsername());
        user.setPasswordHash(this.passwordEncoder.encode(request.getPassword()));
        user.setEnabled(request.isEnabled());
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());

        this.managementUserRepository.save(user);

        this.auditService.record(organization, "CREATE_TENANT_ADMIN", "MANAGEMENT_USER", user.getId().toString(),
                startedAt, "Tenant administrator created");

        return TenantAdminResponse.from(user);
    }

    @Transactional(readOnly = true)
    public TenantAdminResponse getTenantAdmin(Long organizationId) {
        return TenantAdminResponse.from(this.getTenantAdminEntity(organizationId));
    }

    @Transactional
    public TenantAdminResponse updateTenantAdmin(Long organizationId, TenantAdminRequest request) {
        long startedAt = System.nanoTime();
        ManagementUser user = this.getTenantAdminEntity(organizationId);

        if(!user.getUsername().equals(request.getUsername())
                && this.managementUserRepository.existsByUsername(request.getUsername())) {
            throw new ApiException(HttpStatus.CONFLICT, "Username already exists");
        }

        user.setUsername(request.getUsername());
        user.setPasswordHash(this.passwordEncoder.encode(request.getPassword()));
        user.setEnabled(request.isEnabled());
        user.setUpdatedAt(LocalDateTime.now());

        this.auditService.record(user.getOrganization(), "UPDATE_TENANT_ADMIN", "MANAGEMENT_USER", user.getId().toString(),
                startedAt, "Tenant administrator updated");

        return TenantAdminResponse.from(user);
    }

    @Transactional
    public void deleteTenantAdmin(Long organizationId) {
        long startedAt = System.nanoTime();

        ManagementUser user = getTenantAdminEntity(organizationId);

        this.auditService.record(user.getOrganization(), "DELETE_TENANT_ADMIN", "MANAGEMENT_USER", user.getId().toString(),
                startedAt, "Tenant administrator deleted");

        this.managementUserRepository.delete(user);
    }

    // Tenant Organization CRUD

    @Transactional(readOnly = true)
    public OrganizationResponse getOwnOrganization() {
        return OrganizationResponse.from(this.tenantContext.getOrganization());
    }

    @Transactional()
    public OrganizationResponse updateOwnOrganization(TenantOrganizationRequest request) {
        long startedAt = System.nanoTime();

        Organization organization = this.tenantContext.getOrganization();
        validateUniqueOrganization(request.getName(), organization.getSlug(), organization.getId());

        organization.setName(request.getName());
        organization.setUpdatedAt(LocalDateTime.now());

        this.auditService.record(organization, "UPDATE_OWN_ORGANIZATION", "MANAGEMENT_USER", organization.getId().toString(),
                startedAt, "Tenant updated it's organization");

        return OrganizationResponse.from(organization);
    }

    private ManagementUser getTenantAdminEntity(Long organizationId) {
        getOrganizationOrThrow(organizationId);
        return managementUserRepository.findByOrganizationId(organizationId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Tenant administrator not found"));
    }

    private Organization getOrganizationOrThrow(Long organizationId) {
        return this.organizationRepository.findByIdAndStatusNot(organizationId,
                OrganizationStatus.DELETED.toString()).orElseThrow( () ->
                new ApiException(HttpStatus.NOT_FOUND, "Organization doesn't exists")
        );
    }

    private void validateUniqueOrganization(String name, String slug, Long organizationId) {
        if(this.organizationRepository.existsByNameIgnoreCase(name)){
            Organization current = organizationId == null ? null :
                    this.organizationRepository.findById(organizationId).orElse(null);
            if(current == null || !current.getName().equalsIgnoreCase(name)){
                throw new ApiException(HttpStatus.CONFLICT, "Organization name already exists");
            }
        }
        if(this.organizationRepository.existsBySlugIgnoreCase(slug)){
            Organization current = organizationId == null ? null :
                    this.organizationRepository.findById(organizationId).orElse(null);
            if(current == null || !current.getSlug().equalsIgnoreCase(slug)){
                throw new ApiException(HttpStatus.CONFLICT, "Organization slug already exists");
            }
        }
    }
}
