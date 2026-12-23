const formatJourMois = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" });

/** "2026-11-12" -> Date a minuit, heure locale. */
export function lireDate(texte) {
  const [annee, mois, jour] = texte.split("-").map(Number);
  return new Date(annee, mois - 1, jour);
}

/** "2026-11-12" -> Date a 23:59:59, heure locale. */
export function finDeJournee(texte) {
  const date = lireDate(texte);
  date.setHours(23, 59, 59, 999);
  return date;
}

/** "12 nov. → 14 nov. 2026" */
export function formatPeriode(debut, fin) {
  return `${formatJourMois.format(lireDate(debut))} → ${formatJourMois.format(lireDate(fin))} ${lireDate(fin).getFullYear()}`;
}