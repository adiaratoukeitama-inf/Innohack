import client from "./client";

// ---------- Hackathons ----------

export async function creerHackathon(hackathon) {
  const { data } = await client.post("/admin/hackathons", hackathon);
  return data;
}

export async function modifierHackathon(id, hackathon) {
  const { data } = await client.put(`/admin/hackathons/${id}`, hackathon);
  return data;
}

export async function supprimerHackathon(id) {
  await client.delete(`/admin/hackathons/${id}`);
}

// ---------- Demandes d'inscription ----------

export async function demandesInscription(statut = "EN_ATTENTE") {
  const { data } = await client.get("/admin/inscriptions", { params: { statut } });
  return data;
}

export async function accepterInscription(id) {
  const { data } = await client.patch(`/admin/inscriptions/${id}/accepter`);
  return data;
}

export async function refuserInscription(id, motif) {
  const { data } = await client.patch(`/admin/inscriptions/${id}/refuser`, { motif });
  return data;
}

// ---------- Juges ----------

export async function inviterJuge(invitation) {
  const { data } = await client.post("/admin/invitations-juges", invitation);
  return data;
}

export async function listerInvitationsJuges() {
  const { data } = await client.get("/admin/invitations-juges");
  return data;
}

export async function listerJuges() {
  const { data } = await client.get("/admin/juges");
  return data;
}

export async function jugesDuHackathon(hackathonId) {
  const { data } = await client.get(`/admin/hackathons/${hackathonId}/juges`);
  return data;
}

export async function affecterJuge(hackathonId, jugeId) {
  await client.put(`/admin/hackathons/${hackathonId}/juges/${jugeId}`);
}

export async function retirerJuge(hackathonId, jugeId) {
  await client.delete(`/admin/hackathons/${hackathonId}/juges/${jugeId}`);
}
export async function definirPhotoEquipe(inscriptionId, photoUrl) {
  await client.put(`/admin/inscriptions/${inscriptionId}/photo`, { photoUrl });
}
// ---------- Tableau de bord et suivi ----------

export async function tableauDeBordAdmin() {
  const { data } = await client.get("/admin/tableau-de-bord");
  return data;
}

export async function classementAdmin(hackathonId) {
  const { data } = await client.get(`/admin/hackathons/${hackathonId}/classement`);
  return data;
}