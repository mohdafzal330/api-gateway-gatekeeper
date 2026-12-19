package com.gatekeeper.api_management.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Setter
@Getter
public class TenantOrganizationRequest {
    @NotBlank
    @Size(max = 100)
    private String name;
}
