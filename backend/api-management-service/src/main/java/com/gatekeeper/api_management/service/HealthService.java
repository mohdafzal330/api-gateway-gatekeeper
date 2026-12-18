package com.gatekeeper.api_management.service;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.sql.SQLException;

@RequiredArgsConstructor
@Service
public class HealthService {
    private final JdbcTemplate jdbcTemplate;

    public String getHealth(){
        try {
            Integer result = jdbcTemplate.queryForObject("SELECT 1", Integer.class);
            if(Integer.valueOf(1).equals(result)){
                return "UP";
            }
            return "DOWN";
        } catch (Exception ex){
            System.out.println("DB connection failed");
            return "DOWN";
        }
    }
}
