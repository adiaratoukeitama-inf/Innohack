import client from "./client";

export async function listerHackathons(statut) {
  const { data } = await client.get("/hackathons", { params: statut ? { statut } : {} });
  return data;
}

export async function trouverHackathon(id) {
  const { data } = await client.get(`/hackathons/${id}`);
  return data;
}

export async function classementHackathon(id) {
  const { data } = await client.get(`/hackathons/${id}/classement`);
  return data;
}
export async function statistiques() {
  const { data } = await client.get("/hackathons/statistiques");
  return data;
}
export async function resultatsHackathons() {
  const { data } = await client.get("/hackathons/resultats");
  return data;
}