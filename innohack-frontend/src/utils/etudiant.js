import { finDeJournee } from "./dates";

/** Phase (0 a 3) d'une inscription, pour la frise. */
export function phaseInscription(inscription, maintenant = new Date()) {
  if (inscription.statutHackathon === "OUVERT") return 0;
  if (inscription.statutHackathon === "TERMINE") return 3;
  return maintenant <= finDeJournee(inscription.dateLimiteDepot) ? 1 : 2;
}

/** Le depot est-il possible en ce moment ? (inscription acceptee + periode de depot) */
export function depotOuvert(inscription, maintenant = new Date()) {
  return inscription.statutInscription === "ACCEPTEE" && phaseInscription(inscription, maintenant) === 1;
}

/** Choisit l'action la plus utile pour l'etudiant, par ordre d'urgence. */
export function prochaineEtape(equipes, inscriptions, utilisateurId) {
  const actives = inscriptions.filter((i) => i.statutInscription !== "REFUSEE");

  // 1. Pas encore d'equipe
  if (equipes.length === 0) {
    return {
      titre: "Créer votre équipe",
      texte: "Tout commence par une équipe : créez la vôtre ou rejoignez-en une avec un lien d'invitation.",
      action: "Créer une équipe",
      lien: "/etudiant/equipes/nouvelle",
    };
  }

  // 2. Un projet a deposer : c'est le plus urgent
  const aDeposer = actives.find((i) => depotOuvert(i) && !i.projetDepose);
  if (aDeposer) {
    return {
      titre: "Déposer votre projet",
      texte: `${aDeposer.hackathonTitre} · équipe ${aDeposer.equipeNom}`,
      action: "Déposer le projet",
      lien: `/etudiant/inscriptions/${aDeposer.id}/depot`,
      echeance: finDeJournee(aDeposer.dateLimiteDepot),
      inscription: aDeposer,
    };
  }

  // 3. Une demande en attente de validation
  const enAttente = actives.find((i) => i.statutInscription === "EN_ATTENTE");
  if (enAttente) {
    return {
      titre: "Demande en cours d'examen",
      texte: `L'administrateur examine l'inscription de ${enAttente.equipeNom} à ${enAttente.hackathonTitre}. Vous serez fixés très bientôt.`,
      action: "Voir le hackathon",
      lien: `/hackathons/${enAttente.hackathonId}`,
      inscription: enAttente,
    };
  }

  // 4. Une equipe dont je suis chef, encore trop petite pour s'inscrire
  const equipeIncomplete = equipes.find((e) => e.chefId === utilisateurId && e.nombreMembres < 2);
  if (equipeIncomplete) {
    return {
      titre: "Inviter des membres",
      texte: `Il faut au moins 2 membres dans « ${equipeIncomplete.nom} » pour participer à un hackathon.`,
      action: "Inviter",
      lien: `/etudiant/equipes/${equipeIncomplete.id}`,
    };
  }

  // 5. Aucune participation en cours (eventuellement apres un refus)
  if (actives.length === 0) {
    const refusee = inscriptions.find((i) => i.statutInscription === "REFUSEE");
    return {
      titre: refusee ? "Demande non retenue" : "Choisir un hackathon",
      texte: refusee
        ? `La demande pour ${refusee.hackathonTitre} n'a pas été retenue${
            refusee.motifRefus ? ` : « ${refusee.motifRefus} »` : "."
          } D'autres défis vous attendent.`
        : "Votre équipe est prête. Trouvez un défi qui vous inspire et inscrivez-vous.",
      action: "Voir les hackathons ouverts",
      lien: "/hackathons?statut=OUVERT",
    };
  }

  // 6. Un projet deja depose, encore modifiable
  const depose = actives.find((i) => depotOuvert(i) && i.projetDepose);
  if (depose) {
    return {
      titre: "Projet déposé",
      texte: `Vous pouvez encore le modifier pour ${depose.hackathonTitre}.`,
      action: "Modifier le dépôt",
      lien: `/etudiant/inscriptions/${depose.id}/depot`,
      echeance: finDeJournee(depose.dateLimiteDepot),
      inscription: depose,
    };
  }

  // 7. Des resultats disponibles
  const termine = actives.find((i) => i.statutHackathon === "TERMINE");
  if (termine) {
    return {
      titre: "Résultats disponibles",
      texte: `Le classement de ${termine.hackathonTitre} est publié.`,
      action: "Voir le classement",
      lien: `/hackathons/${termine.hackathonId}#classement`,
      inscription: termine,
    };
  }

  // 8. Rien d'urgent
  const enCours = actives[0];
  return {
    titre: "Tout est en ordre",
    texte: `Votre équipe participe à ${enCours.hackathonTitre}. Rien à faire pour le moment.`,
    action: "Voir le hackathon",
    lien: `/hackathons/${enCours.hackathonId}`,
    inscription: enCours,
  };
}