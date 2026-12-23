import axios from "axios";

const CLE_TOKEN = "innohack_token";

// Une seule instance d'axios, configuree une fois pour toutes
const client = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL}/api`,
});

// ---------- Gestion du jeton ----------

export function enregistrerToken(token) {
  localStorage.setItem(CLE_TOKEN, token);
}

export function lireToken() {
  return localStorage.getItem(CLE_TOKEN);
}

export function supprimerToken() {
  localStorage.removeItem(CLE_TOKEN);
}

// ---------- Avant chaque requete : on ajoute le jeton ----------

client.interceptors.request.use((config) => {
  const token = lireToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ---------- Apres chaque reponse : jeton expire ou invalide ----------

client.interceptors.response.use(
  (reponse) => reponse,
  (erreur) => {
    const status = erreur.response?.status;
    const estConnexion = erreur.config?.url?.includes("/auth/login");

    if (status === 401 && !estConnexion) {
      supprimerToken();
      window.location.href = "/connexion";
    }
    return Promise.reject(erreur);
  }
);

// ---------- Lire le message d'erreur renvoye par le backend ----------

export function messageErreur(erreur) {
  const donnees = erreur.response?.data;
  if (donnees?.message) {
    return donnees.message;
  }
  if (!erreur.response) {
    return "Impossible de contacter le serveur";
  }
  return "Une erreur est survenue";
}

/** Erreurs de validation champ par champ ({ email: "...", nom: "..." }). */
export function erreursChamps(erreur) {
  return erreur.response?.data?.erreurs ?? {};
}

export default client;