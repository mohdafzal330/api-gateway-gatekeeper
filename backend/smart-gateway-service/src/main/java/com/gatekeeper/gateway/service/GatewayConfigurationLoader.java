package com.gatekeeper.gateway.service;

import com.gatekeeper.gateway.client.ManagementApiClient;
import com.gatekeeper.gateway.dto.response.GatewayRoute;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class GatewayConfigurationLoader implements ApplicationRunner {
    private final ManagementApiClient managementApiClient;
    private final RouteRegistry routeRegistry;

    public GatewayConfigurationLoader(ManagementApiClient managementApiClient, RouteRegistry routeRegistry) {
        this.managementApiClient = managementApiClient;
        this.routeRegistry = routeRegistry;
    }

    @Override
    public void run(ApplicationArguments args) throws Exception {
        this.refresh();
    }

    public void refresh() {
        List<GatewayRoute> routeList = this.managementApiClient.fetchActiveRoutes();
        this.routeRegistry.replaceAllRoutes(routeList);
    }
}
