import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { messageErreur } from "../../api/client";
import { accueilDuRole } from "../../routes/chemins";
import Bouton from "../../components/ui/Bouton";
import Champ from "../../components/ui/Champ";
import Cristal from "../../components/ui/Cristal";

export default function Connexion() {
  const { connecter } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [erreurServeur, setErreurServeur] = useState("");
  const messageSucces = location.state?.message;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { email: location.state?.email ?? "" } });

  async function envoyer(donnees) {
    setErreurServeur("");
    try {
      const utilisateur = await connecter(donnees.email, donnees.motDePasse);
      navigate(location.state?.depuis ?? accueilDuRole(utilisateur.role), { replace: true });
    } catch (erreur) {
      setErreurServeur(messageErreur(erreur));
    }
  }

  return (
    <div className="relative mx-auto max-w-md px-6 py-16">
      <Cristal forme="tri" taille={110} rotation={12} className="absolute -right-6 top-6 hidden sm:block" />

      <div className="carte relative animate-apparait p-8">
        <h1 className="titre text-2xl font-extrabold">Bon retour</h1>
        <p className="mt-2 text-sm text-texte-doux">Connectez-vous pour retrouver votre espace.</p>

        {messageSucces && (
          <p role="status" className="mt-6 rounded-xl bg-emeraude/10 px-4 py-3 text-sm text-emeraude">
            {messageSucces}
          </p>
        )}

        <form onSubmit={handleSubmit(envoyer)} noValidate className="mt-8 flex flex-col gap-5">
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
            autoComplete="current-password"
            erreur={errors.motDePasse?.message}
            {...register("motDePasse", { required: "Le mot de passe est obligatoire" })}
          />

          {erreurServeur && (
            <p role="alert" className="rounded-xl bg-alerte/10 px-4 py-3 text-sm text-alerte">
              {erreurServeur}
            </p>
          )}

          <Bouton type="submit" icone={ArrowRight} disabled={isSubmitting} className="mt-2 w-full">
            {isSubmitting ? "Connexion..." : "Se connecter"}
          </Bouton>
        </form>

        <p className="mt-6 text-center text-sm text-texte-doux">
          Pas encore de compte ?{" "}
          <Link to="/inscription" className="font-medium text-ciel hover:underline">
            Créer un compte
          </Link>
        </p>
      </div>
    </div>
  );
}