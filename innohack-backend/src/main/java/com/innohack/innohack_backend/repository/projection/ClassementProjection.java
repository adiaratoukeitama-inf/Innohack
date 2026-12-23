package com.innohack.innohack_backend.repository.projection;

/** Une ligne du classement ( la soumission et sa moyenne ponderee). */
public interface ClassementProjection {

    Long getSoumissionId();

    Double getMoyenne();
}