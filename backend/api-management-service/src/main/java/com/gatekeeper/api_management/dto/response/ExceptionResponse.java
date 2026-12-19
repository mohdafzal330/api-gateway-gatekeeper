package com.gatekeeper.api_management.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;
import org.springframework.http.HttpStatus;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Map;

@Setter
@Getter
@AllArgsConstructor
public class ExceptionResponse {
    private HttpStatus status;
    private String message;
    private Map<String, String> errors = new LinkedHashMap<>();
    private String path;
    private LocalDateTime timestamp;
}
