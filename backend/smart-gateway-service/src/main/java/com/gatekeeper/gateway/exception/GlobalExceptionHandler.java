package com.gatekeeper.gateway.exception;

import com.gatekeeper.gateway.dto.response.ExceptionResponse;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.LocalDateTime;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(GatewayPolicyException.class)
    public ResponseEntity<ExceptionResponse> handleGatewayException(GatewayPolicyException exception,
                                                                HttpServletRequest request){
        return exceptionResponse(exception.getStatus(), exception.getMessage(), request.getRequestURI());
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ExceptionResponse> handleGlobalError(Exception exception,
                                                               HttpServletRequest request){
        return exceptionResponse(HttpStatus.INTERNAL_SERVER_ERROR, exception.getMessage(), request.getRequestURI());
    }

    private ResponseEntity<ExceptionResponse> exceptionResponse(HttpStatus httpStatus, String message, String path) {
        return ResponseEntity.status(httpStatus).body(new ExceptionResponse(
                httpStatus, message, path, LocalDateTime.now()
        ));
    }
}
