import client from "./client";

export async function connexion(email, motDePasse) {
  const { data } = await client.post("/auth/login", { email, motDePasse });
  return data;
}

export async function inscription(utilisateur) {
  const { data } = await client.post("/auth/register", utilisateur);
  return data;
}

export async function monProfil() {
  const { data } = await client.get("/utilisateurs/moi");
  return data;
}
export async function infoInvitationJuge(token) {
  const { data } = await client.get(`/invitations-juges/${token}`);
  return data;
}

export async function accepterInvitationJuge(token, motDePasse) {
  const { data } = await client.post(`/invitations-juges/${token}/accepter`, { motDePasse });
  return data;
}
// ---------- Profil ----------

export async function modifierProfil(profil) {
  const { data } = await client.put("/utilisateurs/moi", profil);
  return data;
}

export async function changerMotDePasse(ancienMotDePasse, nouveauMotDePasse) {
  await client.put("/utilisateurs/moi/mot-de-passe", { ancienMotDePasse, nouveauMotDePasse });
}