package com.gatekeeper.api_management.repository;

import com.gatekeeper.api_management.entity.Organization;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OrganizationRepository extends JpaRepository<Organization, Long> {
    boolean existsByNameIgnoreCase(String name);

    boolean existsBySlugIgnoreCase(String slug);

    List<Organization> findAllByStatusNot(String status);

    Optional<Organization> findByIdAndStatusNot(Long id, String status);

    Optional<Organization> findByIdAndStatus(Long id, String status);
}
