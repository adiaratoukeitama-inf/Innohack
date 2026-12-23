# InnoHack

Plateforme web de gestion de hackathons universitaires : inscription des équipes, validation par l'administration, dépôt des projets, évaluation par un jury et publication des résultats.

Projet réalisé dans le cadre du module Spring Boot du Master 2 Ingénierie informatique, Université Mohammed Premier, Oujda.

![Page d'un hackathon](docs/captures/detail-hackathon.png)

## Fonctionnalités

**Partie publique**
- Liste des hackathons filtrée par statut (inscriptions ouvertes, en cours, terminés)
- Page de chaque hackathon : défi, critères d'évaluation, prix, compte à rebours
- Résultats publics avec podiums et photos des lauréats
- Concours ouverts sur Devpost et Kaggle

**Espace étudiant**
- Création d'une équipe de 2 à 5 membres
- Invitation des coéquipiers par email ou par un lien valable 48 heures
- Inscription de l'équipe à un hackathon
- Dépôt du projet : lien GitHub et rapport PDF
- Conseils de rédaction générés par l'IA avant le dépôt

**Espace juge**
- Comptes créés uniquement sur invitation de l'administration
- Notation de chaque critère sur 20, avec la moyenne pondérée calculée en direct
- Informations du dépôt GitHub du projet (langages, commits, activité)
- Résumé du projet généré par l'IA
- Discussion en temps réel entre les juges d'un même jury

**Espace administrateur**
- Création des hackathons, de leurs critères et de leurs prix
- Validation ou refus des demandes d'inscription, avec un motif
- Invitation des juges et composition des jurys (4 juges au maximum)
- Tableau de bord, classement provisoire et photos des lauréats

**Assistant InnoBot**
- Chatbot disponible sur toutes les pages
- Réponses fondées sur les données de la plateforme (RAG) : hackathons, dates, prix, règles
- Réponses personnalisées pour un étudiant connecté

## Technologies

| Partie | Outils |
| --- | --- |
| Backend | Java 21, Spring Boot 4, Spring Data JPA, Hibernate, Spring Security, JWT, Bean Validation, WebSocket (STOMP), JavaMail |
| Base de données | MySQL 8 |
| Frontend | React, Vite, Tailwind CSS 4, React Router, React Hook Form, Axios, @stomp/stompjs, Motion |
| Services externes | API GitHub, Devpost, Kaggle, Groq (modèle de langage), Mailtrap |
| DevOps | Docker, Docker Compose, Nginx, GitHub Actions |

## Architecture

```
React (Vite)  ──  REST JSON + JWT  ──►  Spring Boot  ──►  MySQL
              ──  WebSocket STOMP  ──►       │
                                             └──►  GitHub, Devpost, Kaggle, Groq, SMTP
```

Le backend est organisé en couches :

| Dossier | Rôle |
| --- | --- |
| `controller` | points d'entrée de l'API REST et du WebSocket |
| `service` | règles métier et transactions |
| `repository` | accès aux données avec Spring Data JPA |
| `entity` | les 11 entités de la base |
| `dto` | objets échangés avec le frontend (requêtes et réponses) |
| `mapper` | conversion des entités en DTO |
| `security` | filtre JWT et vérification du WebSocket |
| `config` | sécurité, WebSocket, données de démonstration |
| `exception` | exceptions métier et gestionnaire global des erreurs |

Les appels aux services externes passent tous par le backend : les clés restent secrètes et les réponses sont mises en cache.

## Lancer le projet

### Prérequis

- Java 21
- Node.js 22
- MySQL 8 (par exemple avec XAMPP)

### 1. Configuration

Copier `innohack-backend/.env.example` en `innohack-backend/.env`, puis remplir les valeurs :

| Variable | Rôle |
| --- | --- |
| `DB_USERNAME`, `DB_PASSWORD` | accès à MySQL |
| `JWT_SECRET` | clé de signature des jetons (32 caractères minimum) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | compte administrateur créé au démarrage |
| `MAIL_USERNAME`, `MAIL_PASSWORD` | serveur SMTP pour les invitations (Mailtrap en développement) |
| `GROQ_API_KEY`, `GROQ_MODELE` | assistant IA |
| `GITHUB_TOKEN` | facultatif, augmente la limite de l'API GitHub |
| `KAGGLE_USERNAME`, `KAGGLE_KEY` | facultatif, concours Kaggle |
| `DEMO` | `true` pour créer les données de démonstration |

La base `innohack` est créée automatiquement au premier démarrage.

### 2. Backend

```bash
cd innohack-backend
./mvnw spring-boot:run
```

L'API démarre sur `http://localhost:8080`.

### 3. Frontend

```bash
cd innohack-frontend
npm install
npm run dev
```

L'application est disponible sur `http://localhost:5173`.

### Avec Docker

```bash
docker compose up --build
```

L'application est alors disponible sur `http://localhost:3000`, avec MySQL, le backend et le frontend servi par Nginx.

## Données de démonstration

Avec `DEMO=true`, la base est remplie au premier démarrage : 6 hackathons à différents stades, 9 équipes, 21 étudiants et 6 juges. Les dates sont calculées à partir du jour du lancement.

| Rôle | Email | Mot de passe |
| --- | --- | --- |
| Administrateur | valeur de `ADMIN_EMAIL` | valeur de `ADMIN_PASSWORD` |
| Juge | juge2@demo.innohack.ma | Demo12345 |
| Étudiante | salma@demo.innohack.ma | Demo12345 |

## Intégration continue

À chaque envoi sur la branche `main`, GitHub Actions :

1. compile le backend et lance ses tests avec une base MySQL temporaire ;
2. vérifie le code du frontend et le compile ;
3. construit les images Docker du backend et du frontend.

## Aperçu

| Accueil | Tableau de bord étudiant |
| --- | --- |
| ![Accueil](docs/captures/accueil.png) | ![Tableau de bord étudiant](docs/captures/etudiant.png) |

| Notation par un juge | Résultats |
| --- | --- |
| ![Notation](docs/captures/notation.png) | ![Résultats](docs/captures/resultats.png) |

## Auteure

KEITA Adiaratou · [GitHub](https://github.com/adiaratoukeitama-inf) · [LinkedIn](https://www.linkedin.com/in/adiaratou-keita-b26567423)
