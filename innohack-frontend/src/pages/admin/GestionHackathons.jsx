import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Pencil, Plus, Trash2, Trophy, Users } from "lucide-react";
import { listerHackathons } from "../../api/hackathonApi";
import { supprimerHackathon } from "../../api/adminApi";
import { messageErreur } from "../../api/client";
import { formatPeriode } from "../../utils/dates";
import { formatMontant } from "../../utils/montants";
import BadgeStatut from "../../components/ui/BadgeStatut";
import LienBouton from "../../components/ui/LienBouton";
import Chargement from "../../components/ui/Chargement";

function Action({ to, onClick, libelle, icone: Icone, danger = false }) {
  const classes = `rounded-lg p-2 text-texte-doux transition-colors hover:bg-white/5 ${danger ? "hover:text-alerte" : "hover:text-emeraude"}`;
  return to ? (
    <Link to={to} aria-label={libelle} title={libelle} className={classes}>
      <Icone size={17} aria-hidden="true" />
    </Link>
  ) : (
    <button onClick={onClick} aria-label={libelle} title={libelle} className={classes}>
      <Icone size={17} aria-hidden="true" />
    </button>
  );
}

export default function GestionHackathons() {
  const location = useLocation();
  const [hackathons, setHackathons] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState(location.state?.message ?? "");

  useEffect(() => {
    listerHackathons()
      .then(setHackathons)
      .catch((e) => setErreur(messageErreur(e)))
      .finally(() => setChargement(false));
  }, []);

  async function supprimer(hackathon) {
    if (!window.confirm(`Supprimer « ${hackathon.titre} » ? Cette action est définitive.`)) return;
    setErreur("");
    try {
      await supprimerHackathon(hackathon.id);
      setHackathons((liste) => liste.filter((h) => h.id !== hackathon.id));
      setMessage("Le hackathon a été supprimé.");
    } catch (e) {
      setErreur(messageErreur(e));
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="titre text-sm font-bold text-emeraude">Administration</p>
          <h1 className="titre mt-2 text-3xl font-extrabold">Hackathons</h1>
        </div>
        <LienBouton to="/admin/hackathons/nouveau" icone={Plus}>
          Nouveau hackathon
        </LienBouton>
      </div>

      {message && (
        <p role="status" className="mt-6 rounded-xl bg-emeraude/10 px-4 py-3 text-sm text-emeraude">
          {message}
        </p>
      )}
      {erreur && (
        <p role="alert" className="mt-6 rounded-xl bg-alerte/10 px-4 py-3 text-sm text-alerte">
          {erreur}
        </p>
      )}

      <div className="mt-8">
        {chargement && <Chargement />}

        {!chargement && hackathons.length === 0 && (
          <p className="carte px-6 py-16 text-center text-texte-doux">Aucun hackathon pour le moment. Créez le premier !</p>
        )}

        {!chargement && hackathons.length > 0 && (
          <div className="carte overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-ligne">
                <tr className="titre text-[9px] font-bold text-texte-doux">
                  <th className="px-5 py-4">Titre</th>
                  <th className="px-5 py-4">Statut</th>
                  <th className="px-5 py-4">Dates</th>
                  <th className="px-5 py-4">Prix</th>
                  <th className="px-5 py-4">Équipes</th>
                  <th className="px-5 py-4">Jury</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {hackathons.map((h) => (
                  <tr key={h.id} className="border-b border-ligne transition-colors last:border-0 hover:bg-white/[0.03]">
                    <td className="px-5 py-4">
                      <Link to={`/hackathons/${h.id}`} className="font-semibold hover:text-emeraude">
                        {h.titre}
                      </Link>
                    </td>
                    <td className="px-5 py-4">
                      <BadgeStatut statut={h.statut} />
                    </td>
                    <td className="px-5 py-4 text-texte-doux">{formatPeriode(h.dateDebut, h.dateFin)}</td>
                    <td className="px-5 py-4 text-texte-doux">{h.cagnotte > 0 ? formatMontant(h.cagnotte) : "—"}</td>
                    <td className="px-5 py-4 text-texte-doux">{h.nombreEquipes}</td>
                    <td className="px-5 py-4">
                      <span className={h.nombreJuges >= 4 ? "font-semibold text-emeraude" : "text-texte-doux"}>{h.nombreJuges}/4</span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-1">
                        {h.statut !== "TERMINE" && <Action to={`/admin/hackathons/${h.id}/jury`} libelle={`Jury de ${h.titre}`} icone={Users} />}
                        <Action to={`/admin/hackathons/${h.id}/classement`} libelle={`Classement de ${h.titre}`} icone={Trophy} />
                        {h.statut === "OUVERT" && <Action to={`/admin/hackathons/${h.id}/modifier`} libelle={`Modifier ${h.titre}`} icone={Pencil} />}
                        {h.nombreEquipes === 0 && <Action onClick={() => supprimer(h)} libelle={`Supprimer ${h.titre}`} icone={Trash2} danger />}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}