package com.innohack.innohack_backend.dto.evaluation;

import com.innohack.innohack_backend.dto.soumission.SoumissionResponse;

import java.util.List;

public record EvaluationResponse(
        SoumissionResponse projet,
        List<NoteCritereResponse> notes,
        boolean complete
) {
}