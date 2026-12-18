package com.gatekeeper.api_management.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;
import org.springframework.http.HttpStatus;

import java.time.LocalDateTime;

@Setter
@Getter
@AllArgsConstructor
public class ExceptionResponse {
    private HttpStatus status;
    private String message;
    private String path;
    private LocalDateTime timestamp;
}
