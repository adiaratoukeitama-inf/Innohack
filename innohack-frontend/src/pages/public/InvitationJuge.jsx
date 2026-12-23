import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { accepterInvitationJuge, infoInvitationJuge } from "../../api/authApi";
import { erreursChamps, messageErreur } from "../../api/client";
import Bouton from "../../components/ui/Bouton";
import Champ from "../../components/ui/Champ";
import Chargement from "../../components/ui/Chargement";
import Cristal from "../../components/ui/Cristal";

export default function InvitationJuge() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [info, setInfo] = useState(null);
  const [erreur, setErreur] = useState("");
  const [erreurServeur, setErreurServeur] = useState("");

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm();

  useEffect(() => {
    infoInvitationJuge(token)
      .then(setInfo)
      .catch((e) => setErreur(messageErreur(e)));
  }, [token]);

  async function envoyer({ motDePasse }) {
    setErreurServeur("");
    try {
      const compte = await accepterInvitationJuge(token, motDePasse);
      navigate("/connexion", {
        state: { message: "Votre compte juge est prêt. Connectez-vous pour commencer.", email: compte.email },
      });
    } catch (e) {
      const parChamp = erreursChamps(e);
      Object.entries(parChamp).forEach(([champ, message]) => setError(champ, { message }));
      if (Object.keys(parChamp).length === 0) setErreurServeur(messageErreur(e));
    }
  }

  if (!info && !erreur) return <Chargement />;

  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <div className="carte flex animate-apparait flex-col gap-5 p-8">
        <Cristal forme="tri" taille={72} />

        {erreur && (
          <>
            <h1 className="titre text-2xl font-extrabold">Invitation introuvable</h1>
            <p className="text-sm text-texte-doux">
              Ce lien n'existe pas. Vérifiez qu'il a été copié en entier, ou demandez une nouvelle invitation.
            </p>
          </>
        )}

        {info && !info.valide && (
          <>
            <h1 className="titre text-2xl font-extrabold">Invitation expirée</h1>
            <p className="text-sm text-texte-doux">
              Ce lien a expiré ou a déjà servi. Si vous avez déjà créé votre compte, connectez-vous. Sinon, demandez une
              nouvelle invitation à l'administrateur.
            </p>
          </>
        )}

        {info?.valide && (
          <>
            <div>
              <p className="titre text-xs font-bold text-emeraude">Invitation au jury</p>
              <h1 className="titre mt-2 text-2xl font-extrabold">Bienvenue, {info.prenom}</h1>
              <p className="mt-2 text-sm text-texte-doux">
                Vous êtes invité(e) à rejoindre le jury InnoHack
                {info.hackathonTitre ? ` pour le hackathon « ${info.hackathonTitre} »` : ""}. Il ne vous reste qu'à
                choisir votre mot de passe.
              </p>
            </div>

            <form onSubmit={handleSubmit(envoyer)} noValidate className="flex flex-col gap-5">
              <Champ label="Email" type="email" value={info.email} readOnly autoComplete="username" />
              <Champ
                label="Mot de passe"
                type="password"
                autoComplete="new-password"
                placeholder="8 caractères minimum"
                erreur={errors.motDePasse?.message}
                {...register("motDePasse", {
                  required: "Le mot de passe est obligatoire",
                  minLength: { value: 8, message: "8 caractères minimum" },
                })}
              />
              <Champ
                label="Confirmer le mot de passe"
                type="password"
                autoComplete="new-password"
                erreur={errors.confirmation?.message}
                {...register("confirmation", {
                  required: "Merci de confirmer le mot de passe",
                  validate: (valeur, valeurs) => valeur === valeurs.motDePasse || "Les mots de passe ne correspondent pas",
                })}
              />

              {erreurServeur && (
                <p role="alert" className="rounded-xl bg-alerte/10 px-4 py-3 text-sm text-alerte">
                  {erreurServeur}
                </p>
              )}

              <Bouton type="submit" icone={ArrowRight} disabled={isSubmitting} className="w-full">
                {isSubmitting ? "Création du compte..." : "Créer mon compte juge"}
              </Bouton>
            </form>
          </>
        )}
      </div>
    </div>
  );
}