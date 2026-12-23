import client from "./client";

export async function infosGithub(soumissionId) {
  const { data } = await client.get(`/soumissions/${soumissionId}/github`);
  return data;
}