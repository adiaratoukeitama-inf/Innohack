import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { listerHackathons, statistiques } from "../../api/hackathonApi";
import { useAuth } from "../../context/AuthContext";
import { accueilDuRole } from "../../routes/chemins";
import { lireDate } from "../../utils/dates";
import LienBouton from "../../components/ui/LienBouton";
import Cristal from "../../components/ui/Cristal";
import DecorFond from "../../components/ui/DecorFond";
import Compteur from "../../components/ui/Compteur";
import CarteHackathon from "../../components/hackathon/CarteHackathon";
import BandeauAnnonces from "../../components/accueil/BandeauAnnonces";
import MurLaureats from "../../components/accueil/MurLaureats";
import Partenaires from "../../components/accueil/Partenaires";

const formatJourMois = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" });

/** Hackathon mis en avant : le prochain dont les inscriptions sont ouvertes, sinon un hackathon en cours. */
function choisirALaUne(hackathons) {
  const parDateDebut = [...hackathons].sort((a, b) => lireDate(a.dateDebut) - lireDate(b.dateDebut));
  return (
    parDateDebut.find((h) => h.statut === "OUVERT") ??
    parDateDebut.find((h) => h.statut === "EN_COURS") ??
    null
  );
}

const ETAPES = [
  ["Former l'équipe", "De 2 à 5 membres. Invitez vos coéquipiers par email ou par un lien, sur WhatsApp par exemple.", "hexa"],
  ["S'inscrire", "Le chef inscrit l'équipe à un hackathon ouvert. L'administration valide la demande.", "tri"],
  ["Déposer le projet", "Un lien GitHub et un rapport PDF, modifiables jusqu'à la date limite.", "cube"],
  ["Être évalué", "Un jury de 4 experts note chaque critère. Classement et prix publiés à la fin.", "hexa"],
];

export default function Accueil() {
  const { utilisateur } = useAuth();
  const [hackathons, setHackathons] = useState([]);
  const [chiffres, setChiffres] = useState(null);

  useEffect(() => {
    Promise.all([listerHackathons(), statistiques()])
      .then(([liste, stats]) => {
        setHackathons(liste);
        setChiffres(stats);
      })
      .catch(() => {}); // l'accueil reste lisible meme si l'API ne repond pas
  }, []);

  const aLaUne = choisirALaUne(hackathons);
  const actifs = hackathons.filter((h) => h.statut !== "TERMINE");
  const cagnotteTotale = actifs.reduce((total, h) => total + (h.cagnotte ?? 0), 0);
  const prochains = [...actifs].sort((a, b) => lireDate(a.dateDebut) - lireDate(b.dateDebut)).slice(0, 3);

  return (
    <div className="overflow-hidden">
      {/* ---------- Bandeau defilant ---------- */}
      <BandeauAnnonces hackathons={hackathons} />

      {/* ---------- Titre ---------- */}
      <section className="relative">
        <DecorFond />
        <Cristal forme="hexa" taille={170} rotation={-12} className="absolute -left-6 top-40 hidden md:block" />
        <Cristal forme="hexa" taille={130} rotation={18} className="absolute right-4 top-10 hidden md:block [animation-delay:-3s]" />

        <div className="relative mx-auto flex max-w-4xl flex-col items-center px-6 pb-20 pt-16 text-center">
          {aLaUne && (
            <span className="titre animate-apparait text-sm font-bold text-emeraude">
              <span className="mr-2 inline-block h-2 w-2 animate-pulse rounded-full bg-emeraude" aria-hidden="true" />
              {aLaUne.titre} · dès le {formatJourMois.format(lireDate(aLaUne.dateDebut))}
            </span>
          )}
          <h1 className="titre mt-5 text-5xl font-extrabold leading-none sm:text-7xl">
            <span className="titre-degrade block animate-[apparait_700ms_200ms_both,reflet_6s_linear_infinite]">
              InnoHack
            </span>
            <span className="titre-degrade block animate-[apparait_700ms_320ms_both,reflet_6s_linear_infinite]">
              Hackathons
            </span>
          </h1>
          <p className="mt-6 max-w-xl animate-apparait text-texte-doux [animation-delay:450ms]">
            Formez votre équipe, relevez un défi, et présentez votre projet à un jury de 4 experts. Des prix à la clé.
          </p>
          <div className="mt-8 flex animate-apparait flex-wrap justify-center gap-3 [animation-delay:560ms]">
            <LienBouton to="/hackathons" icone={ArrowRight}>
              Voir les hackathons
            </LienBouton>
            {utilisateur ? (
              <LienBouton to={accueilDuRole(utilisateur.role)} variante="contour">
                Mon espace
              </LienBouton>
            ) : (
              <LienBouton to="/inscription" variante="contour">
                Créer mon compte
              </LienBouton>
            )}
          </div>
        </div>
      </section>

      {/* ---------- Les prix ---------- */}
      <section className="relative mx-auto grid max-w-6xl items-center gap-10 px-6 py-12 md:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="titre text-sm font-bold text-emeraude">Hackez avec InnoHack</p>
          <h2 className="titre mt-3 text-4xl font-extrabold leading-tight sm:text-5xl">
            <Compteur valeur={cagnotteTotale} /> MAD <span className="titre-degrade animate-reflet">de prix</span>
          </h2>
          <p className="mt-4 max-w-md text-texte-doux">
            À gagner sur les hackathons ouverts et en cours. Développeurs, designers et porteurs d'idées : votre projet
            peut faire la différence.
          </p>
        </div>
        <Cristal forme="tri" taille={180} rotation={8} className="justify-self-center" />
      </section>

      {/* ---------- Chiffres ---------- */}
      <section className="mx-auto max-w-6xl px-6" aria-label="Chiffres clés">
        <div className="carte grid divide-y divide-ligne sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {[
            ["Hackathons", chiffres?.hackathons],
            ["Équipes inscrites", chiffres?.inscriptions],
            ["Projets déposés", chiffres?.projetsDeposes],
          ].map(([libelle, valeur]) => (
            <div key={libelle} className="px-6 py-5">
              <p className="titre text-3xl font-extrabold">{valeur != null ? <Compteur valeur={valeur} /> : "—"}</p>
              <p className="mt-1 text-sm text-texte-doux">{libelle}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Prochains hackathons ---------- */}
      {prochains.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 pt-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="titre text-3xl font-extrabold">Hackathons</h2>
            <Link to="/hackathons" className="text-sm text-ciel hover:underline">
              Tous les hackathons ↗
            </Link>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {prochains.map((hackathon, index) => (
              <motion.div
                key={hackathon.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
              >
                <CarteHackathon hackathon={hackathon} />
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* ---------- Laureats ---------- */}
      <MurLaureats />

      {/* ---------- Comment ca marche ---------- */}
      <section className="mx-auto max-w-6xl px-6 pt-20">
        <h2 className="titre text-center text-3xl font-extrabold">Comment ça marche</h2>
        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ETAPES.map(([titre, texte, forme], index) => (
            <motion.li
              key={titre}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.08 }}
              className="carte group flex flex-col gap-3 p-6 transition-colors duration-200 hover:border-emeraude"
            >
              <div className="flex items-start justify-between">
                <span className="titre text-sm font-bold text-emeraude">{String(index + 1).padStart(2, "0")}</span>
                <div className="transition-transform duration-500 group-hover:rotate-12">
                  <Cristal forme={forme} taille={44} flotte={false} />
                </div>
              </div>
              <span className="titre text-sm font-bold">{titre}</span>
              <span className="text-sm leading-relaxed text-texte-doux">{texte}</span>
            </motion.li>
          ))}
        </ol>
      </section>

      {/* ---------- Partenaires ---------- */}
      <Partenaires />
    </div>
  );
}