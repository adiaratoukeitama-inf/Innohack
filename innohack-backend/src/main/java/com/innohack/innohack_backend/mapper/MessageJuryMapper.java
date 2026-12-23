package com.innohack.innohack_backend.mapper;

import com.innohack.innohack_backend.dto.juge.MessageJuryResponse;
import com.innohack.innohack_backend.entity.MessageJury;
import org.springframework.stereotype.Component;

@Component
public class MessageJuryMapper {

    public MessageJuryResponse versResponse(MessageJury message) {
        return new MessageJuryResponse(
                message.getId(),
                message.getContenu(),
                message.getDateEnvoi(),
                message.getAuteur().getId(),
                message.getAuteur().getPrenom(),
                message.getAuteur().getNom()
        );
    }
}