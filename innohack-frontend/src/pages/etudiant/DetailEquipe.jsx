import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, Check, Copy, Link2, MessageCircle, UserPlus } from "lucide-react";
import { ajouterMembre, desactiverLien, detailEquipe, genererLien } from "../../api/equipeApi";
import { messageErreur } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import Avatar from "../../components/ui/Avatar";
import Bouton, { classesBouton } from "../../components/ui/Bouton";
import Champ from "../../components/ui/Champ";
import Chargement from "../../components/ui/Chargement";
import LienBouton from "../../components/ui/LienBouton";

const formatExpiration = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

export default function DetailEquipe() {
  const { id } = useParams();
  const location = useLocation();
  const { utilisateur } = useAuth();

  const [equipe, setEquipe] = useState(null);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState(location.state?.message ?? "");
  const [lien, setLien] = useState(null);
  const [copie, setCopie] = useState(false);
  const [erreurInvitation, setErreurInvitation] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { email: "" } });

  useEffect(() => {
    detailEquipe(id)
      .then(setEquipe)
      .catch((e) => setErreur(messageErreur(e)));
  }, [id]);

  if (erreur) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-6 py-24 text-center">
        <h1 className="titre text-2xl font-extrabold">Équipe inaccessible</h1>
        <p className="text-texte-doux">{erreur}</p>
        <LienBouton to="/etudiant/equipes" variante="contour">
          Mes équipes
        </LienBouton>
      </div>
    );
  }
  if (!equipe) return <Chargement />;

  const estChef = equipe.chefId === utilisateur.id;
  const complete = equipe.nombreMembres >= equipe.maxMembres;

  async function ajouterParEmail({ email }) {
    setErreurInvitation("");
    try {
      const miseAJour = await ajouterMembre(id, email.trim());
      setEquipe(miseAJour);
      setMessage(`${email.trim()} fait maintenant partie de l'équipe.`);
      reset();
    } catch (e) {
      setErreurInvitation(messageErreur(e));
    }
  }

  async function creerLien() {
    setErreurInvitation("");
    try {
      setLien(await genererLien(id));
      setCopie(false);
    } catch (e) {
      setErreurInvitation(messageErreur(e));
    }
  }

  async function supprimerLien() {
    setErreurInvitation("");
    try {
      await desactiverLien(id);
      setLien(null);
      setMessage("Le lien d'invitation a été désactivé.");
    } catch (e) {
      setErreurInvitation(messageErreur(e));
    }
  }

  async function copierLien() {
    await navigator.clipboard.writeText(lien.lien);
    setCopie(true);
    setTimeout(() => setCopie(false), 2000);
  }

  const lienWhatsApp = lien
    ? `https://wa.me/?text=${encodeURIComponent(`Rejoins mon équipe « ${equipe.nom} » sur InnoHack : ${lien.lien}`)}`
    : null;

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <Link to="/etudiant/equipes" className="inline-flex items-center gap-1.5 text-sm text-texte-doux hover:text-texte">
        <ArrowLeft size={16} aria-hidden="true" />
        Mes équipes
      </Link>

      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="titre titre-degrade animate-reflet text-3xl font-extrabold">{equipe.nom}</h1>
        <p className="text-texte-doux">
          {equipe.nombreMembres} sur {equipe.maxMembres} membres
        </p>
      </div>

      {message && (
        <p role="status" className="mt-6 rounded-xl bg-emeraude/10 px-4 py-3 text-sm text-emeraude">
          {message}
        </p>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        {/* Membres */}
        <section className="carte p-6">
          <h2 className="titre text-sm font-bold">Membres</h2>
          <ul className="mt-4 flex flex-col">
            {equipe.membres.map((membre, index) => (
              <li key={membre.id} className="flex items-center gap-3 border-b border-ligne py-3 last:border-0">
                <Avatar prenom={membre.prenom} nom={membre.nom} index={index} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">
                    {membre.prenom} {membre.nom}
                    {membre.id === utilisateur.id && <span className="font-normal text-texte-doux"> (vous)</span>}
                  </p>
                  <p className="truncate text-xs text-texte-doux">{membre.email}</p>
                </div>
                {membre.chef && (
                  <span className="titre rounded-full bg-emeraude/15 px-2.5 py-0.5 text-[9px] font-bold text-emeraude">
                    Chef d'équipe
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>

        {/* Invitations */}
        <section className="carte flex flex-col gap-6 p-6">
          <h2 className="titre text-sm font-bold">Inviter des membres</h2>

          {!estChef && <p className="text-sm text-texte-doux">Seul le chef d'équipe peut inviter de nouveaux membres.</p>}
          {estChef && complete && <p className="text-sm text-texte-doux">L'équipe est complète : 5 membres, c'est le maximum.</p>}

          {estChef && !complete && (
            <>
              <form onSubmit={handleSubmit(ajouterParEmail)} noValidate className="flex flex-col gap-3">
                <Champ
                  label="Par email"
                  type="email"
                  placeholder="prenom.nom@etu.univ.ma"
                  erreur={errors.email?.message}
                  {...register("email", {
                    required: "L'email est obligatoire",
                    pattern: { value: /^\S+@\S+\.\S+$/, message: "Format d'email invalide" },
                  })}
                />
                <div>
                  <Bouton type="submit" variante="contour" icone={UserPlus} disabled={isSubmitting}>
                    Ajouter
                  </Bouton>
                </div>
              </form>

              <div className="flex flex-col gap-3 border-t border-ligne pt-6">
                <p className="text-sm font-semibold">Par lien</p>

                {!lien && (
                  <>
                    <p className="text-sm text-texte-doux">
                      Partagez un lien valable 48 heures. Toute personne qui l'ouvre pourra rejoindre l'équipe.
                    </p>
                    <div>
                      <Bouton variante="contour" icone={Link2} onClick={creerLien}>
                        Générer un lien
                      </Bouton>
                    </div>
                  </>
                )}

                {lien && (
                  <>
                    <div className="flex items-center gap-2 rounded-xl border-[1.5px] border-ligne bg-nuit/60 px-3 py-2.5">
                      <span className="min-w-0 flex-1 truncate font-mono text-xs text-texte">{lien.lien}</span>
                      <button
                        onClick={copierLien}
                        aria-label="Copier le lien"
                        className="rounded-lg p-1.5 text-texte-doux transition-colors hover:bg-white/5 hover:text-emeraude"
                      >
                        {copie ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
                      </button>
                    </div>
                    {copie && (
                      <p role="status" className="text-xs text-emeraude">
                        Lien copié.
                      </p>
                    )}
                    <div className="flex flex-wrap gap-2">
                      <a href={lienWhatsApp} target="_blank" rel="noopener noreferrer" className={classesBouton("secondaire")}>
                        <MessageCircle size={15} aria-hidden="true" />
                        WhatsApp
                      </a>
                      <Bouton variante="danger" onClick={supprimerLien}>
                        Désactiver
                      </Bouton>
                    </div>
                    <p className="text-xs text-texte-pale">
                      Valable jusqu'au {formatExpiration.format(new Date(lien.dateExpiration))}.
                    </p>
                  </>
                )}
              </div>
            </>
          )}

          {erreurInvitation && (
            <p role="alert" className="rounded-xl bg-alerte/10 px-4 py-3 text-sm text-alerte">
              {erreurInvitation}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}