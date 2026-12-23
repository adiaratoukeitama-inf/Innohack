package com.innohack.innohack_backend.controller;

import com.innohack.innohack_backend.dto.admin.TableauBordAdminResponse;
import com.innohack.innohack_backend.service.TableauBordAdminService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/tableau-de-bord")
public class AdminTableauBordController {

    private final TableauBordAdminService tableauBordAdminService;

    public AdminTableauBordController(TableauBordAdminService tableauBordAdminService) {
        this.tableauBordAdminService = tableauBordAdminService;
    }

    @GetMapping
    public TableauBordAdminResponse tableauDeBord() {
        return tableauBordAdminService.tableauDeBord();
    }
}