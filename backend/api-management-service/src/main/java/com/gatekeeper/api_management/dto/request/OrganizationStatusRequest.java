package com.gatekeeper.api_management.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Setter
@Getter
public class OrganizationStatusRequest {
    @NotBlank
    private String status;
}
