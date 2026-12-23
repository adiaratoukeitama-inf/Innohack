const format = new Intl.NumberFormat("fr-FR");

/** 25000 -> "25 000 MAD" */
export function formatMontant(montant) {
  return `${format.format(montant)} MAD`;
}