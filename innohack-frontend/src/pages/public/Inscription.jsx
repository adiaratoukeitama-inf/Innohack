import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { inscription } from "../../api/authApi";
import { erreursChamps, messageErreur } from "../../api/client";
import Bouton from "../../components/ui/Bouton";
import Champ from "../../components/ui/Champ";
import Cristal from "../../components/ui/Cristal";

export default function Inscription() {
  const navigate = useNavigate();
  const [erreurServeur, setErreurServeur] = useState("");

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm();

  async function envoyer({ confirmation, ...donnees }) {
    setErreurServeur("");
    try {
      const compte = await inscription({ ...donnees, role: "ETUDIANT" });
      navigate("/connexion", {
        state: { message: "Votre compte est créé. Vous pouvez vous connecter.", email: compte.email },
      });
    } catch (erreur) {
      const parChamp = erreursChamps(erreur);
      Object.entries(parChamp).forEach(([champ, message]) => setError(champ, { message }));
      if (Object.keys(parChamp).length === 0) setErreurServeur(messageErreur(erreur));
    }
  }

  return (
    <div className="relative mx-auto max-w-lg px-6 py-16">
      <Cristal forme="hexa" taille={120} rotation={-14} className="absolute -left-8 top-4 hidden sm:block" />

      <div className="carte relative animate-apparait p-8">
        <h1 className="titre text-2xl font-extrabold">Rejoindre InnoHack</h1>
        <p className="mt-2 text-sm text-texte-doux">
          Créez votre compte étudiant pour former une équipe et participer aux hackathons.
        </p>

        <form onSubmit={handleSubmit(envoyer)} noValidate className="mt-8 flex flex-col gap-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Champ
              label="Prénom"
              autoComplete="given-name"
              erreur={errors.prenom?.message}
              {...register("prenom", {
                required: "Le prénom est obligatoire",
                maxLength: { value: 80, message: "80 caractères maximum" },
              })}
            />
            <Champ
              label="Nom"
              autoComplete="family-name"
              erreur={errors.nom?.message}
              {...register("nom", {
                required: "Le nom est obligatoire",
                maxLength: { value: 80, message: "80 caractères maximum" },
              })}
            />
          </div>

          <Champ
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="nom@exemple.com"
            erreur={errors.email?.message}
            {...register("email", {
              required: "L'email est obligatoire",
              pattern: { value: /^\S+@\S+\.\S+$/, message: "Format d'email invalide" },
            })}
          />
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

          <Bouton type="submit" icone={ArrowRight} disabled={isSubmitting} className="mt-2 w-full">
            {isSubmitting ? "Création du compte..." : "Créer mon compte"}
          </Bouton>
        </form>

        <p className="mt-6 text-center text-sm text-texte-doux">
          Déjà inscrit ?{" "}
          <Link to="/connexion" className="font-medium text-ciel hover:underline">
            Se connecter
          </Link>
        </p>
        <p className="mt-2 text-center text-xs text-texte-pale">
          Vous êtes juge ? Votre compte est créé sur invitation de l'administrateur.
        </p>
      </div>
    </div>
  );
}