package com.innohack.innohack_backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class InnohackBackendApplication {

    public static void main(String[] args) {
        SpringApplication.run(InnohackBackendApplication.class, args);
    }
}