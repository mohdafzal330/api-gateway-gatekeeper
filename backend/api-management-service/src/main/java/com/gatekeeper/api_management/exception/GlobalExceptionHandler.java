package com.gatekeeper.api_management.exception;

import com.gatekeeper.api_management.dto.response.ExceptionResponse;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.LocalDateTime;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler
    public ResponseEntity<ExceptionResponse> handleApiException(ApiException exception,
                                                                HttpServletRequest request){
        return ResponseEntity.status(exception.getStatus())
                .body(new ExceptionResponse(
                        exception.getStatus(),
                        exception.getMessage(),
                        request.getRequestURI(),
                        LocalDateTime.now()
                ));
    }

    @ExceptionHandler
    public ResponseEntity<ExceptionResponse> handleGlobalError(RuntimeException exception,
                                                               HttpServletRequest request){
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new ExceptionResponse(
                        HttpStatus.INTERNAL_SERVER_ERROR,
                        exception.getMessage(),
                        request.getRequestURI(),
                        LocalDateTime.now()
                ));
    }

}
