package com.innohack.innohack_backend.service;

import com.innohack.innohack_backend.exception.RegleMetierException;
import com.innohack.innohack_backend.exception.RessourceIntrouvableException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;

@Service
public class StockageFichierService {

    private final Path dossier;

    public StockageFichierService(@Value("${app.upload.dir}") String dossierUpload) throws IOException {
        this.dossier = Paths.get(dossierUpload).toAbsolutePath().normalize();
        Files.createDirectories(this.dossier);
    }

    /** Verifie que c'est bien un PDF, l'enregistre et renvoie son nom. */
    public String enregistrerPdf(MultipartFile fichier, String nomFichier) {
        verifierPdf(fichier);

        Path cible = dossier.resolve(nomFichier).normalize();
        try (InputStream contenu = fichier.getInputStream()) {
            Files.copy(contenu, cible, StandardCopyOption.REPLACE_EXISTING);
            return nomFichier;
        } catch (IOException e) {
            throw new UncheckedIOException("Impossible d'enregistrer le fichier", e);
        }
    }

    public Resource charger(String nomFichier) {
        Path chemin = dossier.resolve(nomFichier).normalize();
        if (!Files.exists(chemin)) {
            throw new RessourceIntrouvableException("Fichier introuvable");
        }
        return new FileSystemResource(chemin);
    }

    private void verifierPdf(MultipartFile fichier) {
        if (fichier.isEmpty()) {
            throw new RegleMetierException("Le fichier est vide");
        }

        String nom = fichier.getOriginalFilename();
        if (nom == null || !nom.toLowerCase().endsWith(".pdf")) {
            throw new RegleMetierException("Le rapport doit etre un fichier PDF");
        }

        // Un vrai PDF commence toujours par les caracteres %PDF
        try (InputStream contenu = fichier.getInputStream()) {
            String debut = new String(contenu.readNBytes(4), StandardCharsets.US_ASCII);
            if (!"%PDF".equals(debut)) {
                throw new RegleMetierException("Le fichier n'est pas un PDF valide");
            }
        } catch (IOException e) {
            throw new UncheckedIOException("Impossible de lire le fichier", e);
        }
    }
}