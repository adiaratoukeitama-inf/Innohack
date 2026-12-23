import client from "./client";

export async function concoursExternes() {
  const { data } = await client.get("/concours-externes");
  return data;
}