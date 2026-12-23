package com.innohack.innohack_backend.config;

import com.innohack.innohack_backend.entity.*;
import com.innohack.innohack_backend.enums.Role;
import com.innohack.innohack_backend.enums.StatutInscription;
import com.innohack.innohack_backend.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

/**
 * Remplit la base avec un jeu de donnees de demonstration.
 * Active seulement avec app.demo.enabled=true (DEMO=true dans le .env), et une seule fois.
 * Toutes les dates sont calculees a partir du jour du lancement : les statuts restent coherents.
 */
@Component
@ConditionalOnProperty(name = "app.demo.enabled", havingValue = "true")
public class DonneesDemo implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DonneesDemo.class);
    private static final String MOT_DE_PASSE = "Demo12345";
    private static final String TEMOIN = "juge1@demo.innohack.ma";

    private static final String PHOTO = "https://images.unsplash.com/photo-%s?w=1200&q=80";

    private final UtilisateurRepository utilisateurRepository;
    private final HackathonRepository hackathonRepository;
    private final EquipeRepository equipeRepository;
    private final InscriptionRepository inscriptionRepository;
    private final SoumissionRepository soumissionRepository;
    private final EvaluationRepository evaluationRepository;
    private final MessageJuryRepository messageJuryRepository;
    private final PasswordEncoder passwordEncoder;

    public DonneesDemo(UtilisateurRepository utilisateurRepository,
                       HackathonRepository hackathonRepository,
                       EquipeRepository equipeRepository,
                       InscriptionRepository inscriptionRepository,
                       SoumissionRepository soumissionRepository,
                       EvaluationRepository evaluationRepository,
                       MessageJuryRepository messageJuryRepository,
                       PasswordEncoder passwordEncoder) {
        this.utilisateurRepository = utilisateurRepository;
        this.hackathonRepository = hackathonRepository;
        this.equipeRepository = equipeRepository;
        this.inscriptionRepository = inscriptionRepository;
        this.soumissionRepository = soumissionRepository;
        this.evaluationRepository = evaluationRepository;
        this.messageJuryRepository = messageJuryRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (utilisateurRepository.existsByEmail(TEMOIN)) {
            log.info("Donnees de demonstration deja presentes : rien a faire");
            return;
        }

        LocalDate j = LocalDate.now();

        // =====================================================================
        // LES JUGES (6)
        // =====================================================================
        Utilisateur juge1 = utilisateur("Nadia", "Benali", "juge1@demo.innohack.ma", Role.JUGE);
        Utilisateur juge2 = utilisateur("Karim", "Ouazzani", "juge2@demo.innohack.ma", Role.JUGE);
        Utilisateur juge3 = utilisateur("Sophie", "Martin", "juge3@demo.innohack.ma", Role.JUGE);
        Utilisateur juge4 = utilisateur("Youssef", "Alaoui", "juge4@demo.innohack.ma", Role.JUGE);
        Utilisateur juge5 = utilisateur("Leila", "Chraibi", "juge5@demo.innohack.ma", Role.JUGE);
        Utilisateur juge6 = utilisateur("Mamadou", "Diarra", "juge6@demo.innohack.ma", Role.JUGE);

        // =====================================================================
        // LES ETUDIANTS (20)
        // =====================================================================
        Utilisateur moussa = etudiant("Moussa", "Traoré", "moussa");
        Utilisateur amina = etudiant("Amina", "Diallo", "amina");
        Utilisateur fatou = etudiant("Fatou", "Sow", "fatou");
        Utilisateur ibrahim = etudiant("Ibrahim", "Keita", "ibrahim");
        Utilisateur yasmine = etudiant("Yasmine", "El Amrani", "yasmine");
        Utilisateur omar = etudiant("Omar", "Haddad", "omar");
        Utilisateur salma = etudiant("Salma", "Idrissi", "salma");
        Utilisateur rayan = etudiant("Rayan", "Bennani", "rayan");
        Utilisateur mehdi = etudiant("Mehdi", "Tazi", "mehdi");
        Utilisateur khadija = etudiant("Khadija", "Berrada", "khadija");
        Utilisateur hamza = etudiant("Hamza", "Lahlou", "hamza");
        Utilisateur aya = etudiant("Aya", "Fassi", "aya");
        Utilisateur anas = etudiant("Anas", "Zerouali", "anas");
        Utilisateur ines = etudiant("Inès", "Mansouri", "ines");
        Utilisateur zakaria = etudiant("Zakaria", "Ouali", "zakaria");
        Utilisateur sara = etudiant("Sara", "Benjelloun", "sara");
        Utilisateur nour = etudiant("Nour", "Amrani", "nour");
        Utilisateur ilyas = etudiant("Ilyas", "Kettani", "ilyas");
        Utilisateur meryem = etudiant("Meryem", "Sqalli", "meryem");
        Utilisateur awa = etudiant("Awa", "Coulibaly", "awa");
        Utilisateur souleymane = etudiant("Souleymane", "Cissé", "souleymane");

        // =====================================================================
        // LES EQUIPES (9) : chaque etudiant n'est que dans une equipe
        // =====================================================================
        Equipe batisseurs = equipe("Les Bâtisseurs", moussa, amina);
        Equipe codeSahel = equipe("Code Sahel", fatou, ibrahim);
        Equipe neurones = equipe("Neurones Libres", yasmine, omar);
        Equipe pixels = equipe("Pixels Verts", salma, rayan);
        Equipe atlas = equipe("Atlas Dev", mehdi, khadija, hamza);
        Equipe oasis = equipe("Oasis Tech", aya, anas, ines);
        Equipe algos = equipe("Les Algorithmiciens", zakaria, sara);
        Equipe dataRiders = equipe("Data Riders", nour, ilyas, meryem);
        Equipe koraLab = equipe("Kora Lab", awa, souleymane);

        // =====================================================================
        // 1. TERMINE : Finance inclusive (il y a environ deux mois)
        // =====================================================================
        Hackathon finance = hackathon("Finance inclusive",
                "Concevoir un service numérique qui facilite l'accès aux services financiers pour les étudiants "
                        + "et les petits commerçants : épargne, paiement mobile, gestion de budget.",
                "FinTech", photo("1554224155-6726b3ff858f"),
                j.minusDays(75), j.minusDays(70), j.minusDays(65),
                List.of(critere("Innovation", 2), critere("Impact social", 2), critere("Qualité technique", 1)),
                juge1, juge3, juge5);
        prix(finance, "Grand prix", 10000, null);
        prix(finance, "Deuxième prix", 6000, null);
        prix(finance, "Troisième prix", 3000, null);

        Soumission tontine = depot(accepter(atlas, finance), "Tontine+",
                "Une application qui digitalise les tontines entre amis : cotisations, tour de rôle et rappels automatiques.",
                "https://github.com/spring-projects/spring-petclinic");
        Soumission microCredit = depot(accepter(oasis, finance), "MicroCrédit Facile",
                "Un simulateur de microcrédit qui explique clairement le coût total d'un emprunt aux petits commerçants.",
                "https://github.com/gothinkster/realworld");
        Soumission budget = depot(accepter(dataRiders, finance), "Budget Étudiant",
                "Un tableau de bord qui aide les étudiants à suivre leurs dépenses du mois et à épargner.",
                "https://github.com/twbs/bootstrap");
        Soumission paySahel = depot(accepter(koraLab, finance), "PaySahel",
                "Un prototype de paiement par QR code pour les marchés, utilisable sans connexion permanente.",
                "https://github.com/vitejs/vite");

        noterParTousLesJuges(finance, tontine, 16);
        noterParTousLesJuges(finance, microCredit, 15);
        noterParTousLesJuges(finance, budget, 13.5);
        noterParTousLesJuges(finance, paySahel, 12.5);

        photoEquipe(tontine, "1522202176988-66273c2fd55f");
        photoEquipe(microCredit, "1529156069898-49953e39b3ac");
        photoEquipe(budget, "1543269865-cbf427effbad");

        // =====================================================================
        // 2. TERMINE : Sante connectee (il y a environ un mois)
        // =====================================================================
        Hackathon sante = hackathon("Santé connectée",
                "Imaginer un outil numérique qui aide les patients à mieux suivre leur traitement au quotidien.",
                "Santé numérique", photo("1576091160550-2173dba999ef"),
                j.minusDays(40), j.minusDays(36), j.minusDays(32),
                List.of(critere("Innovation", 2), critere("Utilité pour les patients", 2), critere("Qualité du code", 1)),
                juge1, juge2, juge3, juge4);
        prix(sante, "Grand prix", 8000, null);
        prix(sante, "Deuxième prix", 5000, null);
        prix(sante, "Troisième prix", 2000, "Accompagnement de 3 mois par l'incubateur de l'université");

        Soumission medAssist = depot(accepter(batisseurs, sante), "MedAssist",
                "Un assistant qui rappelle les prises de médicaments et alerte le médecin en cas d'oubli.",
                "https://github.com/spring-projects/spring-petclinic");
        Soumission suiviPlus = depot(accepter(codeSahel, sante), "Suivi+",
                "Un carnet de santé partagé entre le patient, sa famille et l'équipe soignante.",
                "https://github.com/gothinkster/realworld");
        Soumission doseSure = depot(accepter(neurones, sante), "DoseSûre",
                "Une application qui vérifie les interactions entre médicaments à partir d'une photo de l'ordonnance.",
                "https://github.com/twbs/bootstrap");

        noterParTousLesJuges(sante, medAssist, 16.5);
        noterParTousLesJuges(sante, doseSure, 14.5);
        noterParTousLesJuges(sante, suiviPlus, 13);

        photoEquipe(medAssist, "1543269865-cbf427effbad");
        photoEquipe(doseSure, "1522202176988-66273c2fd55f");
        photoEquipe(suiviPlus, "1529156069898-49953e39b3ac");

        // =====================================================================
        // 3. EN COURS, phase d'evaluation : Apprendre autrement
        //    (depots clos depuis hier, les juges notent)
        // =====================================================================
        Hackathon edtech = hackathon("Apprendre autrement",
                "Proposer un outil qui rend l'apprentissage plus motivant pour les collégiens et les lycéens.",
                "Éducation", photo("1503676260728-1c00da094a0b"),
                j.minusDays(8), j.minusDays(1), j.plusDays(2),
                List.of(critere("Pédagogie", 2), critere("Innovation", 1), critere("Expérience utilisateur", 1)),
                juge2, juge4, juge6);
        prix(edtech, "Grand prix", 7000, null);
        prix(edtech, "Deuxième prix", 4000, null);
        prix(edtech, "Prix coup de cœur", null, "Un an d'abonnement à une plateforme de formation en ligne");

        Soumission mathsQuest = depot(accepter(neurones, edtech), "MathsQuest",
                "Un jeu d'aventure où chaque énigme est un exercice de mathématiques adapté au niveau de l'élève.",
                "https://github.com/spring-projects/spring-petclinic");
        Soumission lisMoi = depot(accepter(oasis, edtech), "LisMoi",
                "Une application de lecture à voix haute qui aide les élèves en difficulté à progresser à leur rythme.",
                "https://github.com/gothinkster/realworld");
        Soumission tuteur = depot(accepter(dataRiders, edtech), "Tuteur IA",
                "Un tuteur qui explique les erreurs de l'élève au lieu de donner directement la bonne réponse.",
                "https://github.com/vitejs/vite");

        // Juge 4 a tout note, juge 6 un seul projet, juge 2 rien : il a 3 projets a noter
        noter(edtech, mathsQuest, juge4, 15.5);
        noter(edtech, lisMoi, juge4, 14);
        noter(edtech, tuteur, juge4, 16);
        noter(edtech, tuteur, juge6, 15);

        message(edtech, juge4, "Bonjour à tous, j'ai terminé mes trois évaluations. Tuteur IA m'a beaucoup convaincu.");
        message(edtech, juge6, "Merci Youssef. J'ai noté Tuteur IA, je regarde MathsQuest et LisMoi demain matin.");
        message(edtech, juge4, "Pensez à tester LisMoi sur téléphone, c'est là qu'il prend tout son sens.");

        // =====================================================================
        // 4. EN COURS, phase de depot : Campus durable
        // =====================================================================
        Hackathon campus = hackathon("Campus durable",
                "Réduire la consommation d'énergie et le gaspillage sur le campus grâce au numérique.",
                "Environnement", photo("1497435334941-8c899ee9e8e9"),
                j.minusDays(2), j.plusDays(3), j.plusDays(6),
                List.of(critere("Impact environnemental", 2), critere("Faisabilité", 1), critere("Présentation", 1)),
                juge1, juge2, juge3);
        prix(campus, "Grand prix", 10000, null);
        prix(campus, "Deuxième prix", 5000, null);

        Soumission ecoWatt = depot(accepter(batisseurs, campus), "EcoWatt",
                "Un tableau de bord qui montre en direct la consommation électrique de chaque bâtiment.",
                "https://github.com/spring-projects/spring-petclinic");
        depot(accepter(algos, campus), "TriMalin",
                "Une application qui indique la bonne poubelle en scannant un emballage, avec un classement par résidence.",
                "https://github.com/twbs/bootstrap");
        accepter(pixels, campus); // pas encore de depot : Salma voit « Deposer votre projet »

        noter(campus, ecoWatt, juge1, 15);

        message(campus, juge1, "Bonjour à tous ! J'ai commencé par EcoWatt, le tableau de bord est très clair.");
        message(campus, juge2, "Merci Nadia. Je regarde le dépôt GitHub ce soir, on en reparle demain ?");
        message(campus, juge3, "Parfait pour moi. Pensez à bien vérifier la faisabilité sur le budget du campus.");

        // =====================================================================
        // 5. OUVERT : Agritech (commence dans 10 jours)
        // =====================================================================
        Hackathon agritech = hackathon("Agritech",
                "Aider les petits producteurs à planifier leurs récoltes et à vendre en circuit court.",
                "Agriculture", photo("1500382017468-9049fed747ef"),
                j.plusDays(10), j.plusDays(12), j.plusDays(14),
                List.of(critere("Innovation", 1), critere("Utilité", 2)),
                juge4);
        prix(agritech, "Grand prix", 12000, null);
        prix(agritech, "Deuxième prix", 6000, null);
        prix(agritech, "Prix coup de cœur", null, "Stage de 2 mois chez un partenaire agricole");

        inscription(codeSahel, agritech, StatutInscription.EN_ATTENTE); // Fatou : demande en attente
        accepter(atlas, agritech);

        // =====================================================================
        // 6. OUVERT : Smart City Oujda (commence dans 25 jours, pas encore de jury)
        // =====================================================================
        Hackathon smartCity = hackathon("Smart City Oujda",
                "Rendre la ville plus simple à vivre : transports, stationnement, démarches et signalement des problèmes.",
                "Ville intelligente", photo("1480714378408-67cf0d13bc1b"),
                j.plusDays(25), j.plusDays(28), j.plusDays(30),
                List.of(critere("Utilité pour les habitants", 2), critere("Innovation", 1), critere("Faisabilité", 1)));
        prix(smartCity, "Grand prix", 15000, null);
        prix(smartCity, "Deuxième prix", 8000, null);
        prix(smartCity, "Troisième prix", 4000, null);

        inscription(koraLab, smartCity, StatutInscription.EN_ATTENTE);
        inscription(algos, smartCity, StatutInscription.EN_ATTENTE);
        Inscription refusee = inscription(oasis, smartCity, StatutInscription.REFUSEE);
        refusee.setMotifRefus("Le sujet proposé ne correspond pas au thème du hackathon.");

        log.info("Donnees de demonstration creees : 6 hackathons, 9 equipes, 21 etudiants, 6 juges (mot de passe : {})",
                MOT_DE_PASSE);
    }

    // =========================================================================
    // Outils de creation
    // =========================================================================

    private Utilisateur utilisateur(String prenom, String nom, String email, Role role) {
        Utilisateur u = new Utilisateur();
        u.setPrenom(prenom);
        u.setNom(nom);
        u.setEmail(email);
        u.setMotDePasse(passwordEncoder.encode(MOT_DE_PASSE));
        u.setRole(role);
        u.setActif(true);
        return utilisateurRepository.save(u);
    }

    private Utilisateur etudiant(String prenom, String nom, String identifiant) {
        return utilisateur(prenom, nom, identifiant + "@demo.innohack.ma", Role.ETUDIANT);
    }

    private Equipe equipe(String nom, Utilisateur chef, Utilisateur... membres) {
        Equipe e = new Equipe();
        e.setNom(nom);
        e.setChef(chef);
        e.getMembres().add(chef);
        e.getMembres().addAll(List.of(membres));
        return equipeRepository.save(e);
    }

    private Critere critere(String libelle, double coefficient) {
        Critere c = new Critere();
        c.setLibelle(libelle);
        c.setCoefficient(coefficient);
        return c;
    }

    private Hackathon hackathon(String titre, String description, String theme, String imageUrl,
                                LocalDate debut, LocalDate limiteDepot, LocalDate fin,
                                List<Critere> criteres, Utilisateur... juges) {
        Hackathon h = new Hackathon();
        h.setTitre(titre);
        h.setDescription(description);
        h.setTheme(theme);
        h.setImageUrl(imageUrl);
        h.setDateDebut(debut);
        h.setDateLimiteDepot(limiteDepot);
        h.setDateFin(fin);
        h.setStatut(h.calculerStatut(LocalDate.now()));
        criteres.forEach(h::ajouterCritere);
        h.getJuges().addAll(List.of(juges));
        return hackathonRepository.save(h);
    }

    private void prix(Hackathon hackathon, String libelle, Integer montant, String description) {
        Prix p = new Prix();
        p.setLibelle(libelle);
        p.setMontant(montant);
        p.setDescription(description);
        hackathon.ajouterPrix(p);
    }

    private Inscription inscription(Equipe equipe, Hackathon hackathon, StatutInscription statut) {
        Inscription i = new Inscription();
        i.setEquipe(equipe);
        i.setHackathon(hackathon);
        i.setStatut(statut);
        return inscriptionRepository.save(i);
    }

    private Inscription accepter(Equipe equipe, Hackathon hackathon) {
        return inscription(equipe, hackathon, StatutInscription.ACCEPTEE);
    }

    private Soumission depot(Inscription inscription, String titre, String description, String lienGithub) {
        Soumission s = new Soumission();
        s.setInscription(inscription);
        s.setTitre(titre);
        s.setDescription(description);
        s.setLienGithub(lienGithub);
        return soumissionRepository.save(s);
    }

    private void photoEquipe(Soumission soumission, String idPhoto) {
        soumission.getInscription().setPhotoEquipeUrl(photo(idPhoto));
    }

    private String photo(String id) {
        return PHOTO.formatted(id);
    }

    /** Chaque juge du jury note chaque critere, autour d'une note de base, avec un petit ecart par juge. */
    private void noterParTousLesJuges(Hackathon hackathon, Soumission soumission, double base) {
        int numero = 0;
        for (Utilisateur juge : hackathon.getJuges()) {
            noter(hackathon, soumission, juge, base + (numero % 2 == 0 ? 0.5 : -0.5));
            numero++;
        }
    }

    private void noter(Hackathon hackathon, Soumission soumission, Utilisateur juge, double base) {
        int numeroCritere = 0;
        for (Critere critere : hackathon.getCriteres()) {
            double note = base + (numeroCritere - 1) * 0.5; // un peu de variete entre criteres
            Evaluation e = new Evaluation();
            e.setSoumission(soumission);
            e.setJuge(juge);
            e.setCritere(critere);
            e.setNote(Math.max(0, Math.min(20, note)));
            evaluationRepository.save(e);
            numeroCritere++;
        }
    }

    private void message(Hackathon hackathon, Utilisateur auteur, String contenu) {
        MessageJury m = new MessageJury();
        m.setHackathon(hackathon);
        m.setAuteur(auteur);
        m.setContenu(contenu);
        messageJuryRepository.save(m);
    }
}