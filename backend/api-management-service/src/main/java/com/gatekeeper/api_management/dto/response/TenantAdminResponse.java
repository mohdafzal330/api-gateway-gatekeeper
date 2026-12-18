package com.gatekeeper.api_management.dto.response;

import com.gatekeeper.api_management.entity.ManagementUser;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class TenantAdminResponse {
    private Long id;
    private String username;
    private Long organizationId;
    private boolean enabled;

    public static TenantAdminResponse from(ManagementUser user){
        return new TenantAdminResponse(user.getId(), user.getUsername(), user.getOrganization().getId(), user.getEnabled());
    }
}
