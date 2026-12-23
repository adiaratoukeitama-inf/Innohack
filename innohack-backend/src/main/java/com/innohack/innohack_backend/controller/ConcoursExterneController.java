package com.innohack.innohack_backend.controller;

import com.innohack.innohack_backend.dto.externe.ConcoursExterneResponse;
import com.innohack.innohack_backend.service.ConcoursExterneService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/concours-externes")
public class ConcoursExterneController {

    private final ConcoursExterneService concoursExterneService;

    public ConcoursExterneController(ConcoursExterneService concoursExterneService) {
        this.concoursExterneService = concoursExterneService;
    }

    /** Public : concours Devpost et Kaggle, pour la section « Ailleurs sur le web ». */
    @GetMapping
    public List<ConcoursExterneResponse> lister() {
        return concoursExterneService.lister();
    }
}