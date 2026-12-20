package com.gatekeeper.gateway.service;

import com.gatekeeper.gateway.dto.response.CompiledRoute;
import com.gatekeeper.gateway.dto.response.GatewayRoute;
import org.springframework.http.server.PathContainer;
import org.springframework.stereotype.Service;
import org.springframework.web.util.pattern.PathPattern;
import org.springframework.web.util.pattern.PathPatternParser;

import java.util.*;
import java.util.concurrent.atomic.AtomicReference;

@Service
public class RouteRegistry {
    private final PathPatternParser pathPatternParser;
    AtomicReference <List<CompiledRoute>> atomicRoutes = new AtomicReference<>(Collections.emptyList());

    public RouteRegistry(PathPatternParser pathPatternParser) {
        this.pathPatternParser = pathPatternParser;
    }

    public void replaceAllRoutes(List<GatewayRoute> gatewayRoutes){
        List<CompiledRoute> compiledRoutes = new ArrayList<>();
        if(gatewayRoutes != null){
            for (GatewayRoute route : gatewayRoutes){
                PathPattern pattern = this.pathPatternParser.parse(route.getPathPattern());
                compiledRoutes.add(new CompiledRoute(route, pattern, this.getSourcePrefix(route.getPathPattern())));
            }
        }

        compiledRoutes.sort(new Comparator<CompiledRoute>() {
            @Override
            public int compare(CompiledRoute first, CompiledRoute second) {
                return PathPattern.SPECIFICITY_COMPARATOR.compare(
                        first.getPathPattern(), second.getPathPattern()
                );
            }
        });

        this.atomicRoutes.set(Collections.unmodifiableList(compiledRoutes));
    }

    public Optional<CompiledRoute> find(String requestPath){
        PathContainer pathPattern = PathContainer.parsePath(requestPath);
        for(CompiledRoute route : atomicRoutes.get()){
            if(route.getPathPattern().matches(pathPattern)){
                return Optional.of(route);
            }
        }
        return Optional.empty();
    }

    private String getSourcePrefix(String pathPattern) {
        if(pathPattern.endsWith("**")){
            return pathPattern.substring(0, pathPattern.length() - 3);
        }
        return  pathPattern;
    }
}
