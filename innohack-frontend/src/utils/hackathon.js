import { finDeJournee, lireDate } from "./dates";

export const STATUTS = {
  OUVERT: {
    libelle: "Inscriptions ouvertes",
    classes: "border-[1.5px] border-ciel/50 text-ciel",
    point: "bg-ciel",
  },
  EN_COURS: {
    libelle: "En cours",
    classes: "bg-emeraude text-nuit",
    point: "bg-nuit animate-pulse",
  },
  TERMINE: {
    libelle: "Terminé",
    classes: "bg-white/10 text-texte-doux",
    point: null, // un trophee a la place du point
  },
};

export const PHASES = ["Inscriptions", "Développement et dépôt", "Évaluation", "Résultats"];

/** Index de la phase actuelle (0 a 3), calcule a partir des dates. */
export function phaseActuelle(hackathon, maintenant = new Date()) {
  if (maintenant < lireDate(hackathon.dateDebut)) return 0;
  if (maintenant <= finDeJournee(hackathon.dateLimiteDepot)) return 1;
  if (maintenant <= finDeJournee(hackathon.dateFin)) return 2;
  return 3;
}

/** Prochaine echeance pour le compte a rebours (null s'il n'y en a plus). */
export function prochaineEcheance(hackathon, maintenant = new Date()) {
  const phase = phaseActuelle(hackathon, maintenant);
  if (phase === 0) {
    return { libelle: "Les inscriptions ferment dans", date: lireDate(hackathon.dateDebut) };
  }
  if (phase === 1) {
    return { libelle: "Fin des dépôts dans", date: finDeJournee(hackathon.dateLimiteDepot) };
  }
  return null;
}

function joursRestants(date, maintenant) {
  return Math.ceil((date - maintenant) / 86400000);
}

function formatJours(jours) {
  if (jours <= 1) return "dernier jour";
  return `encore ${jours} j`;
}

/** Delai court affiche sur les cartes. urgent = a afficher en carmin. */
export function delaiCarte(hackathon, maintenant = new Date()) {
  const phase = phaseActuelle(hackathon, maintenant);
  if (phase === 0) {
    const jours = joursRestants(lireDate(hackathon.dateDebut), maintenant);
    return { texte: `Inscriptions : ${formatJours(jours)}`, urgent: jours <= 3 };
  }
  if (phase === 1) {
    const jours = joursRestants(finDeJournee(hackathon.dateLimiteDepot), maintenant);
    return { texte: `Dépôts : ${formatJours(jours)}`, urgent: true };
  }
  if (phase === 2) {
    return { texte: "Évaluation en cours", urgent: false };
  }
  return null;
}