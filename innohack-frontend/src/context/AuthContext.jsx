import { createContext, useContext, useEffect, useState } from "react";
import { connexion, monProfil } from "../api/authApi";
import { enregistrerToken, lireToken, supprimerToken } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [utilisateur, setUtilisateur] = useState(null);
  const [chargement, setChargement] = useState(true);

  // Au demarrage : si un jeton existe, on recupere le profil
  useEffect(() => {
    if (!lireToken()) {
      setChargement(false);
      return;
    }
    monProfil()
      .then(setUtilisateur)
      .catch(() => supprimerToken())
      .finally(() => setChargement(false));
  }, []);

  async function connecter(email, motDePasse) {
    const reponse = await connexion(email, motDePasse);
    enregistrerToken(reponse.token);

    const { token, ...infos } = reponse; // on garde tout sauf le jeton
    setUtilisateur(infos);
    return infos;
  }

  function deconnecter() {
    supprimerToken();
    setUtilisateur(null);
  }

  /** Apres une modification du profil : met a jour l'affichage partout. */
  function mettreAJourUtilisateur(infos) {
    setUtilisateur((actuel) => ({ ...actuel, ...infos }));
  }

  return (
    <AuthContext.Provider value={{ utilisateur, chargement, connecter, deconnecter, mettreAJourUtilisateur }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const contexte = useContext(AuthContext);
  if (!contexte) {
    throw new Error("useAuth doit etre utilise a l'interieur de AuthProvider");
  }
  return contexte;
}