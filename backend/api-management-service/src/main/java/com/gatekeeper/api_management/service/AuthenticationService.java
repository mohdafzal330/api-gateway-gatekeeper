package com.gatekeeper.api_management.service;

import com.gatekeeper.api_management.dto.request.LoginRequest;
import com.gatekeeper.api_management.dto.response.LoginResponse;
import com.gatekeeper.api_management.entity.ManagementUser;
import com.gatekeeper.api_management.entity.OrganizationStatus;
import com.gatekeeper.api_management.exception.ApiException;
import com.gatekeeper.api_management.repository.ManagementUserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Service
public class AuthenticationService {
    private final ManagementUserRepository managementUserRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtEncoder jwtEncoder;
    private final long expirationInSeconds;
    private final String jwtIssuer;

    public AuthenticationService(ManagementUserRepository managementUserRepository,
                                 PasswordEncoder passwordEncoder,
                                 JwtEncoder jwtEncoder,
                                 @Value("${security.jwt.issuer}") String jwtIssuer,
                                 @Value("${security.jwt.expiration-seconds}") long expirationInSeconds){
        this.managementUserRepository = managementUserRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtEncoder = jwtEncoder;
        this.expirationInSeconds = expirationInSeconds;
        this.jwtIssuer = jwtIssuer;
    }

    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request){
        ManagementUser user = managementUserRepository.findByUsername(request.getUsername())
                .orElseThrow(this::invalidCredentials);

        if(!user.getEnabled() || !passwordEncoder.matches(request.getPassword(),user.getPasswordHash())){
            throw invalidCredentials();
        }
        if(user.getOrganization() != null && !user.getOrganization().getStatus().equals(OrganizationStatus.ACTIVE.toString())){
            throw new ApiException(HttpStatus.FORBIDDEN, "Organization is not active");
        }

        Instant issuedAt = Instant.now();
        String role = user.getRole().getName();
        Long organizationId = user.getOrganization() == null ? null : user.getOrganization().getId();

        JwtClaimsSet.Builder claims = JwtClaimsSet.builder()
                .issuer(jwtIssuer)
                .issuedAt(issuedAt)
                .expiresAt(issuedAt.plusSeconds(expirationInSeconds))
                .subject(user.getUsername())
                .claim("role", role);

        if(organizationId != null){
            claims.claim("organizationId", organizationId);
        }

        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        String token = jwtEncoder.encode(JwtEncoderParameters.from(header, claims.build())).getTokenValue();

        return new LoginResponse(token, "Bearer", expirationInSeconds, role, organizationId);
    }

    private RuntimeException invalidCredentials(){
        throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
    }

}
