import client from "./client";

/** historique : [{ role: "utilisateur" | "assistant", contenu }] */
export async function poserQuestion(question, historique) {
  const { data } = await client.post("/assistant", { question, historique });
  return data.reponse;
}