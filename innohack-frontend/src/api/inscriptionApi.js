import client from "./client";

export async function mesInscriptions() {
  const { data } = await client.get("/etudiant/inscriptions");
  return data;
}

export async function inscrireEquipe(equipeId, hackathonId) {
  const { data } = await client.post("/etudiant/inscriptions", { equipeId, hackathonId });
  return data;
}

export async function maSoumission(inscriptionId) {
  const { data } = await client.get(`/etudiant/inscriptions/${inscriptionId}/soumission`);
  return data;
}
export async function conseilsIa(inscriptionId, titre, description) {
  const { data } = await client.post(`/etudiant/inscriptions/${inscriptionId}/conseils-ia`, { titre, description });
  return data.conseils;
}

/** formulaire : un objet FormData (champs texte + fichier PDF). */
export async function deposerProjet(inscriptionId, formulaire) {
  const { data } = await client.post(`/etudiant/inscriptions/${inscriptionId}/soumission`, formulaire);
  return data;
}

/** Telecharge le rapport (protege par le jeton) et l'ouvre dans un nouvel onglet. */
export async function ouvrirRapport(soumissionId) {
  const { data } = await client.get(`/soumissions/${soumissionId}/rapport`, { responseType: "blob" });
  const url = URL.createObjectURL(data);
  window.open(url, "_blank", "noopener");
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}