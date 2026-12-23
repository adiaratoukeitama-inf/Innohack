import client from "./client";

export async function mesHackathonsJuge() {
  const { data } = await client.get("/juge/hackathons");
  return data;
}

export async function projetsAEvaluer(hackathonId) {
  const { data } = await client.get(`/juge/hackathons/${hackathonId}/projets`);
  return data;
}

export async function formulaireEvaluation(soumissionId) {
  const { data } = await client.get(`/juge/soumissions/${soumissionId}/evaluation`);
  return data;
}

export async function enregistrerNotes(soumissionId, notes) {
  const { data } = await client.put(`/juge/soumissions/${soumissionId}/evaluation`, { notes });
  return data;
}
export async function resumeIa(soumissionId) {
  const { data } = await client.get(`/juge/soumissions/${soumissionId}/resume-ia`);
  return data.resume;
}
export async function historiqueMessages(hackathonId) {
  const { data } = await client.get(`/juge/hackathons/${hackathonId}/messages`);
  return data;
}