package com.geno_insights.scolombo.guard.service;

/** A login whose username or PIN doesn't match. One message for both, so the API doesn't reveal which users exist. */
public class InvalidCredentialsException extends RuntimeException {

    public static final String MESSAGE = "Usuario o PIN incorrectos";

    public InvalidCredentialsException() {
        super(MESSAGE);
    }
}
