import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowRight, CalendarRange, ClipboardList, FolderUp, Trophy, UserRoundCheck, Users } from "lucide-react";
import { tableauDeBordAdmin } from "../../api/adminApi";
import { messageErreur } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { formatPeriode } from "../../utils/dates";
import BlocSombre from "../../components/ui/BlocSombre";
import BadgeStatut from "../../components/ui/BadgeStatut";
import BarreProgression from "../../components/ui/BarreProgression";
import LienBouton from "../../components/ui/LienBouton";
import Chargement from "../../components/ui/Chargement";
import Cristal from "../../components/ui/Cristal";
import Compteur from "../../components/ui/Compteur";

const MAX_JUGES = 4;

/** La chose la plus urgente pour l'admin. */
function aTraiter(donnees) {
  if (donnees.demandesEnAttente > 0) {
    const n = donnees.demandesEnAttente;
    return {
      titre: `${n} ${n > 1 ? "demandes d'inscription attendent" : "demande d'inscription attend"} votre réponse`,
      texte: "Des équipes souhaitent participer. Acceptez-les rapidement pour qu'elles puissent se préparer.",
      action: "Voir les demandes",
      lien: "/admin/inscriptions",
    };
  }
  const sansJury = donnees.suivi.find((h) => h.juges === 0);
  if (sansJury) {
    return {
      titre: `« ${sansJury.titre} » n'a pas encore de jury`,
      texte: "Invitez des juges ou affectez des juges existants, jusqu'à 4 par hackathon.",
      action: "Composer le jury",
      lien: `/admin/hackathons/${sansJury.id}/jury`,
    };
  }
  const enRetard = donnees.suivi.find(
    (h) => h.statut === "EN_COURS" && h.evaluationsAttendues > 0 && h.evaluationsFaites < h.evaluationsAttendues
  );
  if (enRetard) {
    return {
      titre: `Évaluation en cours pour « ${enRetard.titre} »`,
      texte: `${enRetard.evaluationsFaites} évaluations sur ${enRetard.evaluationsAttendues} sont faites. Suivez le classement provisoire.`,
      action: "Classement provisoire",
      lien: `/admin/hackathons/${enRetard.id}/classement`,
    };
  }
  return {
    titre: "Tout est à jour",
    texte: "Aucune action en attente. C'est peut-être le moment de lancer un nouveau hackathon ?",
    action: "Nouveau hackathon",
    lien: "/admin/hackathons/nouveau",
  };
}

function ChiffreCle({ icone: Icone, libelle, valeur, alerte = false, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.2 + index * 0.06 }}
      className={`carte p-5 ${alerte ? "border-emeraude bg-emeraude/10" : ""}`}
    >
      <div className="flex items-center justify-between">
        <p className={`titre text-[10px] font-bold ${alerte ? "text-emeraude" : "text-texte-doux"}`}>{libelle}</p>
        <Icone size={18} className={alerte ? "text-emeraude" : "text-texte-pale"} aria-hidden="true" />
      </div>
      <p className="titre mt-3 text-4xl font-extrabold">
        <Compteur valeur={valeur} duree={900} />
      </p>
    </motion.div>
  );
}

export default function TableauBordAdmin() {
  const { utilisateur } = useAuth();
  const [donnees, setDonnees] = useState(null);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    tableauDeBordAdmin()
      .then(setDonnees)
      .catch((e) => setErreur(messageErreur(e)));
  }, []);

  if (erreur) return <p className="mx-auto max-w-6xl px-6 py-16 text-alerte">{erreur}</p>;
  if (!donnees) return <Chargement />;

  const priorite = aTraiter(donnees);

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="titre animate-apparait text-3xl font-extrabold">Bonjour {utilisateur.prenom}</h1>
          <p className="mt-2 animate-apparait text-texte-doux [animation-delay:80ms]">Voici l'état de la plateforme aujourd'hui.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <LienBouton to="/admin/hackathons" variante="contour">
            Hackathons
          </LienBouton>
          <LienBouton to="/admin/juges" variante="contour">
            Juges
          </LienBouton>
        </div>
      </div>

      {/* A traiter */}
      <BlocSombre className="mt-6 flex animate-apparait flex-col gap-4 p-8 [animation-delay:160ms]">
        <Cristal forme="hexa" taille={130} rotation={12} className="absolute -right-4 -top-4 opacity-80" />
        <span className="titre relative text-[11px] font-bold text-emeraude">
          <span className="mr-2 inline-block h-2 w-2 animate-pulse rounded-full bg-emeraude" aria-hidden="true" />À traiter
        </span>
        <h2 className="titre relative text-2xl font-extrabold">{priorite.titre}</h2>
        <p className="relative max-w-2xl text-texte-doux">{priorite.texte}</p>
        <div className="relative">
          <LienBouton to={priorite.lien} icone={ArrowRight}>
            {priorite.action}
          </LienBouton>
        </div>
      </BlocSombre>

      {/* Chiffres cles */}
      <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Chiffres clés">
        <ChiffreCle index={0} icone={CalendarRange} libelle="Hackathons actifs" valeur={donnees.hackathonsActifs} />
        <ChiffreCle
          index={1}
          icone={ClipboardList}
          libelle="Demandes en attente"
          valeur={donnees.demandesEnAttente}
          alerte={donnees.demandesEnAttente > 0}
        />
        <ChiffreCle index={2} icone={UserRoundCheck} libelle="Juges" valeur={donnees.juges} />
        <ChiffreCle index={3} icone={FolderUp} libelle="Projets déposés" valeur={donnees.projetsDeposes} />
      </section>

      {/* Suivi */}
      <section className="mt-12">
        <h2 className="titre text-xl font-extrabold">Hackathons actifs</h2>

        {donnees.suivi.length === 0 && (
          <p className="carte mt-4 px-6 py-12 text-center text-texte-doux">
            Aucun hackathon actif.{" "}
            <Link to="/admin/hackathons/nouveau" className="text-ciel hover:underline">
              Créer un hackathon
            </Link>
          </p>
        )}

        <ul className="mt-5 flex flex-col gap-4">
          {donnees.suivi.map((h, index) => (
            <motion.li
              key={h.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: index * 0.06 }}
              className="carte p-6 transition-colors duration-200 hover:border-ligne-forte"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="titre text-base font-bold">{h.titre}</h3>
                    <BadgeStatut statut={h.statut} />
                  </div>
                  <p className="mt-1 text-sm text-texte-doux">{formatPeriode(h.dateDebut, h.dateFin)}</p>
                </div>
                <div className="flex gap-2">
                  <LienBouton to={`/admin/hackathons/${h.id}/jury`} variante="contour" className="px-3.5 py-2">
                    <Users size={14} aria-hidden="true" />
                    Jury
                  </LienBouton>
                  <LienBouton to={`/admin/hackathons/${h.id}/classement`} variante="contour" className="px-3.5 py-2">
                    <Trophy size={14} aria-hidden="true" />
                    Classement
                  </LienBouton>
                </div>
              </div>

              <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div>
                  <dt className="text-xs text-texte-doux">Équipes</dt>
                  <dd className="titre mt-1 text-2xl font-extrabold">{h.equipes}</dd>
                </div>
                <div>
                  <dt className="text-xs text-texte-doux">Demandes</dt>
                  <dd className={`titre mt-1 text-2xl font-extrabold ${h.demandesEnAttente > 0 ? "text-emeraude" : ""}`}>
                    {h.demandesEnAttente}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-texte-doux">Jury</dt>
                  <dd className="titre mt-1 text-2xl font-extrabold">
                    {h.juges}
                    <span className="text-base text-texte-pale">/{MAX_JUGES}</span>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-texte-doux">Projets</dt>
                  <dd className="titre mt-1 text-2xl font-extrabold">{h.projetsDeposes}</dd>
                </div>
              </dl>

              {h.statut === "EN_COURS" && h.evaluationsAttendues > 0 && (
                <div className="mt-5">
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="text-texte-doux">Évaluations</span>
                    <span className="font-semibold">
                      {h.evaluationsFaites} / {h.evaluationsAttendues}
                    </span>
                  </div>
                  <BarreProgression
                    valeur={h.evaluationsFaites}
                    total={h.evaluationsAttendues}
                    libelle={`${h.evaluationsFaites} évaluations faites sur ${h.evaluationsAttendues}`}
                  />
                </div>
              )}
            </motion.li>
          ))}
        </ul>
      </section>
    </div>
  );
}