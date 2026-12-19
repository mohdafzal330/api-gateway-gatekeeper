package com.gatekeeper.api_management.exception;

import com.gatekeeper.api_management.dto.response.ExceptionResponse;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler
    public ResponseEntity<ExceptionResponse> handleApiException(ApiException exception,
                                                                HttpServletRequest request){
        return exceptionResponse(exception.getStatus(), exception.getMessage(),null, request.getRequestURI());
    }

    @ExceptionHandler
    public ResponseEntity<ExceptionResponse> handleValidation(MethodArgumentNotValidException exception,
                                                              HttpServletRequest request){
        Map<String, String> errors = new LinkedHashMap<>();

        exception.getBindingResult().getFieldErrors().forEach(error ->
                errors.put(error.getField(), error.getDefaultMessage()));
        return exceptionResponse(HttpStatus.BAD_REQUEST, "Request validation failed", errors, request.getRequestURI());
    }

    @ExceptionHandler
    public ResponseEntity<ExceptionResponse> handleGlobalError(Exception exception,
                                                               HttpServletRequest request){
        return exceptionResponse(HttpStatus.INTERNAL_SERVER_ERROR, exception.getMessage(),null, request.getRequestURI());
    }

    private ResponseEntity<ExceptionResponse> exceptionResponse(HttpStatus httpStatus, String message, Map<String, String> errors, String path) {
        return ResponseEntity.status(httpStatus).body(new ExceptionResponse(
                httpStatus, message, errors, path, LocalDateTime.now()
        ));
    }
}
