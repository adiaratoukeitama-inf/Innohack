import client from "./client";

// ---------- Equipes ----------

export async function mesEquipes() {
  const { data } = await client.get("/etudiant/equipes");
  return data;
}

export async function creerEquipe(equipe) {
  const { data } = await client.post("/etudiant/equipes", equipe);
  return data;
}

export async function detailEquipe(id) {
  const { data } = await client.get(`/etudiant/equipes/${id}`);
  return data;
}

export async function ajouterMembre(equipeId, email) {
  const { data } = await client.post(`/etudiant/equipes/${equipeId}/membres`, { email });
  return data;
}

// ---------- Invitations ----------

export async function genererLien(equipeId) {
  const { data } = await client.post(`/etudiant/equipes/${equipeId}/invitations`);
  return data;
}

export async function desactiverLien(equipeId) {
  await client.delete(`/etudiant/equipes/${equipeId}/invitations`);
}

export async function infoInvitation(token) {
  const { data } = await client.get(`/invitations/${token}`);
  return data;
}

export async function accepterInvitation(token) {
  const { data } = await client.post(`/etudiant/invitations/${token}/accepter`);
  return data;
}