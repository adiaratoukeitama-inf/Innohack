import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { accepterInvitation, infoInvitation } from "../../api/equipeApi";
import { messageErreur } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import Bouton from "../../components/ui/Bouton";
import LienBouton from "../../components/ui/LienBouton";
import Chargement from "../../components/ui/Chargement";
import Cristal from "../../components/ui/Cristal";

function Note({ children }) {
  return <p className="rounded-xl bg-white/5 px-4 py-3 text-sm text-texte-doux">{children}</p>;
}

export default function Rejoindre() {
  const { token } = useParams();
  const { utilisateur } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [info, setInfo] = useState(null);
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [erreurAction, setErreurAction] = useState("");

  useEffect(() => {
    infoInvitation(token)
      .then(setInfo)
      .catch((e) => setErreur(messageErreur(e)));
  }, [token]);

  async function rejoindre() {
    setEnvoi(true);
    setErreurAction("");
    try {
      const equipe = await accepterInvitation(token);
      navigate(`/etudiant/equipes/${equipe.id}`, { state: { message: `Bienvenue dans l'équipe ${equipe.nom} !` } });
    } catch (e) {
      setErreurAction(messageErreur(e));
      setEnvoi(false);
    }
  }

  if (!info && !erreur) return <Chargement />;

  const complete = info && info.nombreMembres >= info.maxMembres;

  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <div className="carte flex animate-apparait flex-col items-center gap-4 p-8 text-center">
        <Cristal forme="hexa" taille={84} />

        {erreur ? (
          <>
            <h1 className="titre text-2xl font-extrabold">Lien introuvable</h1>
            <p className="text-sm text-texte-doux">Ce lien d'invitation n'existe pas. Vérifiez qu'il a été copié en entier.</p>
          </>
        ) : (
          <>
            <p className="text-sm text-texte-doux">Vous êtes invité(e) à rejoindre l'équipe</p>
            <h1 className="titre titre-degrade animate-reflet text-3xl font-extrabold">{info.nomEquipe}</h1>
            <p className="text-sm text-texte-doux">
              Chef d'équipe : {info.nomChef} · {info.nombreMembres} sur {info.maxMembres} membres
            </p>

            <div className="mt-2 w-full">
              {!info.valide && <Note>Ce lien a expiré ou a été désactivé. Demandez un nouveau lien à votre chef d'équipe.</Note>}
              {info.valide && complete && <Note>Cette équipe est déjà complète.</Note>}

              {info.valide && !complete && !utilisateur && (
                <div className="flex flex-col gap-3">
                  <LienBouton to="/connexion" state={{ depuis: location.pathname }} icone={ArrowRight} className="w-full">
                    Se connecter pour rejoindre
                  </LienBouton>
                  <p className="text-xs text-texte-pale">Pas encore de compte ? Créez-le, puis rouvrez ce lien.</p>
                </div>
              )}

              {info.valide && !complete && utilisateur && utilisateur.role !== "ETUDIANT" && (
                <Note>Seuls les comptes étudiants peuvent rejoindre une équipe.</Note>
              )}

              {info.valide && !complete && utilisateur?.role === "ETUDIANT" && (
                <Bouton onClick={rejoindre} disabled={envoi} icone={ArrowRight} className="w-full">
                  {envoi ? "Un instant..." : "Rejoindre l'équipe"}
                </Bouton>
              )}

              {erreurAction && (
                <p role="alert" className="mt-3 rounded-xl bg-alerte/10 px-4 py-3 text-sm text-alerte">
                  {erreurAction}
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}