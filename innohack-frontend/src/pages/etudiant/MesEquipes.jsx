import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { Plus } from "lucide-react";
import { mesEquipes } from "../../api/equipeApi";
import { messageErreur } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import Avatar from "../../components/ui/Avatar";
import LienBouton from "../../components/ui/LienBouton";
import Chargement from "../../components/ui/Chargement";
import Cristal from "../../components/ui/Cristal";

export default function MesEquipes() {
  const { utilisateur } = useAuth();
  const [equipes, setEquipes] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    mesEquipes()
      .then(setEquipes)
      .catch((e) => setErreur(messageErreur(e)))
      .finally(() => setChargement(false));
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="titre text-sm font-bold text-emeraude">Espace étudiant</p>
          <h1 className="titre mt-2 text-3xl font-extrabold">Mes équipes</h1>
        </div>
        <LienBouton to="/etudiant/equipes/nouvelle" icone={Plus}>
          Créer une équipe
        </LienBouton>
      </div>

      <div className="mt-8">
        {chargement && <Chargement />}

        {erreur && (
          <p role="alert" className="rounded-xl bg-alerte/10 px-4 py-3 text-sm text-alerte">
            {erreur}
          </p>
        )}

        {!chargement && !erreur && equipes.length === 0 && (
          <div className="carte flex flex-col items-center gap-4 px-6 py-16 text-center">
            <Cristal forme="hexa" taille={80} />
            <p className="text-texte">Vous ne faites encore partie d'aucune équipe.</p>
            <p className="text-sm text-texte-doux">Créez la vôtre, ou demandez un lien d'invitation à un chef d'équipe.</p>
          </div>
        )}

        {equipes.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {equipes.map((equipe, index) => (
              <motion.div
                key={equipe.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: index * 0.06 }}
              >
                <Link
                  to={`/etudiant/equipes/${equipe.id}`}
                  className="carte flex h-full flex-col gap-4 p-6 transition-all duration-200 hover:-translate-y-1 hover:border-emeraude
                    focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emeraude"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="titre text-base font-bold">{equipe.nom}</h2>
                    {equipe.chefId === utilisateur.id && (
                      <span className="titre rounded-full bg-emeraude/15 px-2.5 py-0.5 text-[9px] font-bold text-emeraude">
                        Chef
                      </span>
                    )}
                  </div>
                  <div className="flex -space-x-2">
                    {equipe.membres.map((membre, i) => (
                      <Avatar key={membre.id} prenom={membre.prenom} nom={membre.nom} index={i} />
                    ))}
                  </div>
                  <p className="mt-auto text-sm text-texte-doux">
                    {equipe.nombreMembres} sur {equipe.maxMembres} membres
                  </p>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}